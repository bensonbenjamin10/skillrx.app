import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, readingDate, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dayWord } from '../src/modules/path/domain/weeks-view';
import { buildTestApp } from '../src/test-app';
import { pack, withoutPictures } from './fixtures/packs';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91975${run.slice(1)}`;
const doctorPhone = `+91974${run.slice(1)}`;
const otherPhone = `+91973${run.slice(1)}`;
// The narrative reads an Obstetrics book, so other suites' Medicine and Surgery fixtures in the same database stay out of its map.
const book = `path-book-${run}`;
const A = '/v1/admin/content';
const CAP = 'community-acquired-pneumonia';
const AKI = 'acute-kidney-injury';
const DKA = 'diabetic-ketoacidosis';

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let other = '';
let me = '';

const call = async (method: Method, path: string, body?: unknown, token = doctor) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
/** Imports a real content pack topic into this run's book and signs it off. */
const publish = async (name: string) => {
  const d = withoutPictures(pack(name));
  d.topic.book = book;
  d.drafting.draftedAt = new Date().toISOString(); // a new document each run, so a re-import is never "identical to live"
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  const published = await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin);
  expect(published.status, JSON.stringify(published.json)).toBe(200);
};
const plan = async (token = doctor) => {
  const r = await call('GET', '/v1/path/plan', undefined, token);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return r.json.plan as Json;
};
const today = async (token = doctor) => (await call('GET', '/v1/today', undefined, token)).json.today as Json;
const library = async () => Object.fromEntries((((await call('GET', '/v1/library')).json.library.parts as Json[]).flatMap((p) => p.notes as Json[])).map((n) => [n.slug, n])) as Record<string, Json>;
const rail = (p: Json) => (p.weeks as Json[]).map((w) => [w.week, w.when, `${w.read}/${w.total}`, (w.notes as Json[]).map((n) => `${n.slug}:${n.state}`).join(' ')]);
const finish = async (slug: string, last: string, token = doctor) => {
  await call('PUT', `/v1/learning/topics/${slug}/position`, { blockId: last, at: new Date().toISOString(), sentAt: new Date().toISOString() }, token);
  expect((await call('POST', `/v1/learning/topics/${slug}/complete`, { readingSeconds: 14 * 60 }, token)).status).toBe(200);
};
/**
 * Moves the doctor's plan (and what they finished on it) `days` back, as if they had started then, with this run's
 * notes signed off before that (a week only owes a note that was already published).
 */
const backdate = async (days: number) => {
  await sql`update learning.completions set completed_at = completed_at - make_interval(days => ${days}) where doctor_id = ${me}`;
  await sql`update path.profiles set completed_at = completed_at - make_interval(days => ${days}) where doctor_id = ${me}`;
  await sql`update content.topic_versions set signed_off_at = signed_off_at - make_interval(days => ${days + 1})
    where topic_id in (select id from content.topics where slug in (${CAP}, ${AKI}, ${DKA}))`;
};
const indiaDay = () => readingDate(new Date(), 'Asia/Kolkata');

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  // Earlier runs' Obstetrics topics, and the three this run publishes, start withdrawn (a disposable database).
  await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where slug in (${CAP}, ${AKI}, ${DKA})
       or chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.specialty_id = 'obgyn')`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  other = await signIn(otherPhone);
  me = (await call('GET', '/v1/me')).json.id as string;
  await call('PATCH', '/v1/me', { displayName: 'Path Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Obstetrics fixture book', edition: '1e', shortLabel: 'OB1', specialtyId: 'obgyn' }, admin);
  for (const [n, title, part] of [[126, 'Pneumonia', 'Infectious diseases'], [310, 'Acute kidney injury', 'Kidney'], [405, 'Diabetes mellitus', null]] as const)
    expect((await call('PUT', `${A}/books/${book}/chapters/${n}`, { title, pages: { from: n * 7, to: n * 8 + 100 }, part }, admin)).status).toBe(200);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a resident opens the Path: the whole plan by week, and where they stand in it', () => {
  it('needs a signed-in doctor, and there is no plan before onboarding is finished', async () => {
    expect((await call('GET', '/v1/path/plan', undefined, '')).status).toBe(401);
    expect(await plan()).toBeNull();
  });

  it('onboards an Obstetrics resident; with nothing published the path is honestly empty', async () => {
    await call('PATCH', '/v1/me', { displayName: 'Dr Meera' });
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' });
    await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' });
    const p = await plan();
    expect(p).toMatchObject({ status: 'noTopics', date: indiaDay(), dailyMinutes: 30, topicsRead: 0, topicsTotal: 0, percent: 0, week: 1, before: 0, weeks: [], parts: [], finishBy: null, line: null });
    expect(p.exam).toMatchObject({ id: 'exit-exam', name: 'Exit exam' });
    expect(p.exam.daysLeft).toBeGreaterThan(300);
  });

  it('once notes are signed off: week 1 holds them, the first is today’s, and Rx says when the reading ends', async () => {
    await publish(CAP);
    await publish(AKI);
    await publish(DKA);
    const p = await plan();
    expect(p).toMatchObject({ status: 'ready', topicsRead: 0, topicsTotal: 3, percent: 0, onPace: null, behind: 0, week: 1, before: 0 });
    expect(rail(p)).toEqual([[1, 'here', '0/3', `${CAP}:today ${AKI}:new ${DKA}:new`]]);
    expect(p.weeks[0]).toMatchObject({ from: indiaDay(), to: addDays(indiaDay(), 6) });
    expect(p.weeks[0].notes[0]).toMatchObject({ slug: CAP, title: 'Community-acquired pneumonia', chapter: { number: 126, title: 'Pneumonia' }, minutes: 14, minutesLeft: null, checks: 6, checksAnswered: 0, checksRight: 0 });
    // Three 14-minute notes at 30 minutes a day: two today, the third tomorrow.
    expect(p.finishBy).toBe(addDays(indiaDay(), 1));
    expect(p.firstMock > p.finishBy).toBe(true);
    expect(p.line).toMatch(new RegExp(`^At 30 min a day you finish all 3 by ${dayWord(p.finishBy)}, (about )?\\d+ (days?|weeks?|months?) before your first mock\\.$`));
    expect(p.parts).toEqual([{ title: 'Infectious diseases', read: 0, total: 1 }, { title: 'Kidney', read: 0, total: 1 }, { title: null, read: 0, total: 1 }]);
    // The same topic, the same count and the same states as Today and the Library show.
    const t = await today();
    expect(t.session.topic).toMatchObject({ slug: CAP, minutes: 14 });
    expect(t.progress).toMatchObject({ topicsDone: 0, topicsTotal: 3, week: 1 });
    // This week on Today (ADR-0036): the second note later today, the third tomorrow, whatever weekday the run falls on.
    expect(t.thisWeek).toMatchObject({ read: 0, today: [{ slug: AKI, minutes: 14 }], next: { on: addDays(indiaDay(), 1), notes: [{ slug: DKA }] }, rest: [], weeksLine: null, weeksVersion: 0 });
    expect(t.thisWeek.total).toBe(t.week.days[6].date === indiaDay() ? 2 : 3);
    expect(t.thisWeek.line).toMatch(/^At 30 min a day you finish all 3 notes on \d+ [A-Z][a-z]{2} \d{4}, about \d+ months before your exit exam\.$/);
    const l = await library();
    for (const n of p.weeks[0].notes as Json[]) expect(l[n.slug]).toMatchObject({ state: n.state, minutes: n.minutes, minutesLeft: n.minutesLeft, planWeek: 1 });
  });

  it('reading part of a note makes it Continue, with the Library’s minutes left', async () => {
    const ids = (withoutPictures(pack(AKI)).blocks as Json[]).map((b) => b.id as string);
    await call('PUT', `/v1/learning/topics/${AKI}/position`, { blockId: ids[Math.floor(ids.length / 2)]!, at: new Date().toISOString(), sentAt: new Date().toISOString() });
    const n = (await plan()).weeks[0].notes[1];
    expect(n).toMatchObject({ slug: AKI, state: 'continue' });
    expect(n.minutesLeft).toBe((await library())[AKI]!.minutesLeft);
  });

  it('finishing today’s note: read, the count and the bar move, and the part-read one becomes today’s', async () => {
    await finish(CAP, 'b-cap-summary');
    const p = await plan();
    expect(p).toMatchObject({ status: 'ready', topicsRead: 1, topicsTotal: 3, percent: 33, before: 0 });
    expect(rail(p)).toEqual([[1, 'here', '1/3', `${CAP}:read ${AKI}:today ${DKA}:new`]]);
    expect(p.weeks[0].notes[1].minutesLeft).toBeGreaterThan(0);
    expect(p.parts[0]).toEqual({ title: 'Infectious diseases', read: 1, total: 1 });
    expect((await today()).progress).toMatchObject({ topicsDone: 1, topicsTotal: 3 });
  });

  it('fifteen days on with two notes unread: two weeks past, the two notes laid again from today, and Rx names the gap', async () => {
    await backdate(15);
    const p = await plan();
    expect(p).toMatchObject({ status: 'ready', week: 3, onPace: false, behind: 2, topicsRead: 1 });
    expect(rail(p)).toEqual([[1, 'past', '1/1', `${CAP}:read`], [2, 'past', '0/0', ''], [3, 'here', '0/2', `${AKI}:today ${DKA}:new`]]);
    expect(p.weeks.map((w: Json) => w.from)).toEqual([addDays(indiaDay(), -15), addDays(indiaDay(), -8), addDays(indiaDay(), -1)]);
    expect(p.line).toMatch(/^You are 2 topics behind the plan\. At 30 min a day you finish all 3 by /);
    expect(p.finishBy).toBe(indiaDay());
    const t = await today();
    expect(t).toMatchObject({ status: 'ready', onPace: false, progress: { week: 3, topicsDone: 1, topicsTotal: 3 } });
    expect(t.session.topic.slug).toBe(AKI);
    expect(t.session.reason).toMatch(/You are 2 topics behind the plan\. Each extra topic you read closes the gap by one\.$/);
    // The Library says the same week for the notes still to read.
    const l = await library();
    expect([l[AKI]!.planWeek, l[DKA]!.planWeek]).toEqual([3, 3]);
    // A revision of a note the doctor is behind on changes nothing: the note has been there since its first sign-off.
    const akiIn = async () => ((await call('GET', `/v1/books/${book}/toc`)).json.chapters as Json[]).flatMap((c) => c.topics as Json[]).find((n) => n.slug === AKI)!;
    const was = await akiIn();
    await publish(AKI);
    const now = await akiIn();
    expect(now.version).toBe(was.version + 1);
    expect(now.reviewedAt > was.reviewedAt).toBe(true);
    expect(now.liveSince).toBe(was.liveSince);
    expect(await plan()).toMatchObject({ onPace: false, behind: 2 });
    expect(rail(await plan())).toEqual(rail(p));
  });

  it('a switch of goal starts a new plan: what was read before it stays read, in no week of the new plan', async () => {
    const date = addDays(indiaDay(), 400);
    expect((await call('PUT', '/v1/path/profile', { targetDate: date, complete: true })).status).toBe(200);
    const p = await plan();
    expect(p).toMatchObject({ week: 1, before: 1, topicsRead: 1, topicsTotal: 3, onPace: null, behind: 0 });
    expect(rail(p)).toEqual([[1, 'here', '0/2', `${AKI}:today ${DKA}:new`]]);
    expect(p.exam.date).toBe(date);
  });

  it('every note read: the path is done, with nothing left to pace', async () => {
    await finish(AKI, 'b-aki-summary');
    await finish(DKA, 'b-dka-summary');
    const p = await plan();
    expect(p).toMatchObject({ status: 'pathDone', topicsRead: 3, topicsTotal: 3, percent: 100, finishBy: null, line: null, before: 1 });
    expect(rail(p)).toEqual([[1, 'here', '2/2', `${AKI}:read ${DKA}:read`]]);
    expect(p.parts.map((x: Json) => `${x.read}/${x.total}`)).toEqual(['1/1', '1/1', '1/1']);
  });

  it('another doctor sees the same plan with none of this doctor’s reading', async () => {
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 2, specialtyId: 'obgyn' }, other);
    await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' }, other);
    const p = await plan(other);
    expect(p).toMatchObject({ status: 'ready', topicsRead: 0, topicsTotal: 3, before: 0 });
    expect(rail(p)).toEqual([[1, 'here', '0/3', `${CAP}:today ${AKI}:new ${DKA}:new`]]);
  });

  it('back after fifteen days with nothing read: Today asks for one day of reading, the Path lays real weeks from today, and the day can be finished', async () => {
    // The other doctor's plan started fifteen days ago (their own row, by their own id); the notes were signed off before that.
    const them = (await call('GET', '/v1/me', undefined, other)).json.id as string;
    await sql`update path.profiles set completed_at = completed_at - make_interval(days => 15) where doctor_id = ${them}`;
    const p = await plan(other);
    expect(p).toMatchObject({ status: 'ready', week: 3, onPace: false, behind: 3, topicsRead: 0, topicsTotal: 3 });
    // Nothing is piled into the weeks that passed: two notes fit today's 30 minutes, the third is tomorrow's.
    expect(rail(p)).toEqual([[1, 'past', '0/0', ''], [2, 'past', '0/0', ''], [3, 'here', '0/3', `${CAP}:today ${AKI}:new ${DKA}:new`]]);
    expect(p.finishBy).toBe(addDays(indiaDay(), 1));
    expect(p.line).toMatch(/^You are 3 topics behind the plan\. At 30 min a day you finish all 3 by /);
    const t = await today(other);
    expect(t).toMatchObject({ status: 'ready', onPace: false, progress: { week: 3, topicsDone: 0, topicsTotal: 3 } });
    expect(t.session.topic.slug).toBe(CAP);
    expect(t.session.reason).toMatch(/You are 3 topics behind the plan\. Each extra topic you read closes the gap by one\.$/);

    // One note read: today's time is not used up, so the next one is still today's.
    await finish(CAP, 'b-cap-summary', other);
    const mid = await today(other);
    expect(mid).toMatchObject({ status: 'ready', onPace: false });
    expect(mid.session.topic.slug).toBe(AKI);
    expect(mid.session.reason).toMatch(/You are 2 topics behind the plan\. Each extra topic you read closes the gap by one\.$/);
    expect((await plan(other)).behind).toBe(2);

    // Today's time read: the day is done although the doctor is still one note behind the first plan, and that note is tomorrow's.
    await finish(AKI, 'b-aki-summary', other);
    const done = await today(other);
    expect(done).toMatchObject({ status: 'doneToday', onPace: false, progress: { week: 3, topicsDone: 2, topicsTotal: 3 } });
    const after = await plan(other);
    expect(after).toMatchObject({ status: 'doneToday', behind: 1, topicsRead: 2 });
    expect(rail(after)).toEqual([[1, 'past', '0/0', ''], [2, 'past', '0/0', ''], [3, 'here', '2/3', `${CAP}:read ${AKI}:read ${DKA}:new`]]);
    expect(after.finishBy).toBe(addDays(indiaDay(), 1));
  });

  it('a goal that can no longer be planned has no Path, no Library and no Today alike', async () => {
    // The exam leaves the catalogue under the other doctor's saved goal (their own row, by their own id).
    const them = (await call('GET', '/v1/me', undefined, other)).json.id as string;
    await sql`update path.profiles set exam_id = 'an-exam-no-longer-offered' where doctor_id = ${them}`;
    expect(await plan(other)).toBeNull();
    expect((await call('GET', '/v1/library', undefined, other)).json.library).toBeNull();
    expect((await call('GET', '/v1/today', undefined, other)).json.today).toBeNull();
  });
});
