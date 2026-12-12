import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, indiaToday, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91985${run.slice(1)}`;
const doctorPhone = `+91984${run.slice(1)}`;
const otherPhone = `+91983${run.slice(1)}`;
// Every medicine pack goes into this run's book, so it is the medicine book with the most live topics (the one a PG
// aspirant and a medicine resident learn on), whatever other suites left live in the same database.
const book = `switch-book-${run}`;
const PACKS = ['fever-of-unknown-origin', 'community-acquired-pneumonia', 'infective-endocarditis', 'acute-kidney-injury', 'diabetic-ketoacidosis'];
const pack = (name: string) => JSON.parse(readFileSync(new URL(`../../../content/medicine/${name}.json`, import.meta.url), 'utf8')) as Json;
// The packs pin pictures that live in staging's media library, not in this test database, and this suite is about
// the path, not media: drop picture blocks and the cards drawn from them.
const PICTURES = new Set(['image', 'labelled-image']);
const withoutPictures = (d: Json): Json => {
  const gone = new Set((d.blocks as Json[]).filter((b) => PICTURES.has(b.type as string)).map((b) => b.id as string));
  return { ...d, blocks: (d.blocks as Json[]).filter((b) => !gone.has(b.id as string)), cards: (d.cards as Json[]).filter((c) => !gone.has(c.sourceBlockId as string)) };
};
const A = '/v1/admin/content';
const FUO = '/v1/learning/topics/fever-of-unknown-origin';

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let other = '';
let doctorId = '';

const call = async (method: Method, path: string, body?: unknown, token = doctor) => {
  const res = await app.getHttpAdapter().getInstance().inject({
    method,
    url: path,
    payload: body as object | undefined,
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const today = async (token = doctor) => (await call('GET', '/v1/today', undefined, token)).json.today as Json;
const profile = async () => (await call('GET', '/v1/path/profile')).json.profile as Json;
const history = async (token = doctor) => (await call('GET', '/v1/path/history', undefined, token)).json.changes as Json[];
const preview = (body: unknown) => call('POST', '/v1/path/switch/preview', body);
const goalRows = () => sql`select * from path.goal_changes where doctor_id = ${doctorId} order by changed_at`;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  other = await signIn(otherPhone);
  doctorId = (await call('GET', '/v1/me')).json.id as string;
  await call('PATCH', '/v1/me', { displayName: 'Switch Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Medicine fixture book', edition: '1e', shortLabel: 'MX1', specialtyId: 'general-medicine' }, admin);
  for (const c of pack('book').chapters as Json[]) await call('PUT', `${A}/books/${book}/chapters/${c.number}`, { title: c.title, pages: c.pages }, admin);
  for (const slug of PACKS) {
    const d = withoutPictures(pack(slug));
    d.topic.book = book;
    d.drafting.draftedAt = new Date().toISOString();
    const imported = await call('POST', `${A}/import`, d, admin);
    expect(imported.status, JSON.stringify(imported.json)).toBe(200);
    const published = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin);
    expect(published.status, JSON.stringify(published.json)).toBe(200);
  }
});
afterAll(async () => {
  // This run's medicine topics leave the map, so later suites plan over their own.
  if (sql)
    await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.slug = ${book})`.catch(() => undefined);
  await app?.close();
  await sql?.end();
});

describe('a resident who finished the taster switches to PG aspirant; the path re-plans and the history is kept', () => {
  it('the switch routes need a signed-in doctor, and a finished setup', async () => {
    expect((await call('POST', '/v1/path/switch/preview', {}, '')).status).toBe(401);
    expect((await call('GET', '/v1/path/history', undefined, '')).status).toBe(401);
    const early = await preview({ segment: 'pg' });
    expect(early.json.error).toMatchObject({ code: 'VALIDATION_FAILED', message: 'Finish setting up your path first.' });
    expect(await history()).toEqual([]);
  });

  it('onboards as a first-year medicine resident, finishes the taster, and ten days pass without reading', async () => {
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1 });
    const done = await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' });
    expect(done.json.profile).toMatchObject({ segment: 'resident', examId: 'exit-exam', step: 'done' });
    expect((await today()).session.topic.slug).toBe('fever-of-unknown-origin');
    await call('PUT', `${FUO}/position`, { blockId: 'b-fuo-summary', at: new Date().toISOString(), sentAt: new Date().toISOString() });
    expect((await call('POST', `${FUO}/complete`, { readingSeconds: 12 * 60 })).json.firstFinish).toBe(true);
    // Onboarding saves never wrote history: the goal was not finished until the last one.
    expect(await history()).toEqual([]);
    await sql`update learning.completions set completed_at = completed_at - interval '10 days' where doctor_id = ${doctorId}`;
    await sql`update path.profiles set completed_at = completed_at - interval '10 days' where doctor_id = ${doctorId}`;
    const t = await today();
    expect(t).toMatchObject({ status: 'ready', onPace: false, progress: { topicsDone: 1, topicsTotal: 5, week: 2 } });
    expect(t.session.reason).toMatch(/4 topics behind/);
  });

  it('previews a switch to PG aspirant with NEET PG on a date of their own: the new goal and Today, nothing saved', async () => {
    const before = { profile: await profile(), today: await today() };
    const date = addDays(indiaToday(new Date()), 250);
    const p = await preview({ segment: 'pg', examId: 'neet-pg', targetDate: date, dailyMinutes: 45 });
    expect(p.status, JSON.stringify(p.json)).toBe(200);
    expect(p.json).toMatchObject({ changed: true, restarts: true, topicsKept: 1, topicsElsewhere: 0 });
    expect(p.json.profile).toMatchObject({ segment: 'pg', residencyYear: null, specialtyId: null, examId: 'neet-pg', targetDate: date, targetDateSetBy: 'doctor', dailyMinutes: 45, step: 'done' });
    expect(p.json.profile.preview.daysLeft).toBe(250);
    // Today re-planned from today: on the new plan's first day, the taster stays finished, nobody is behind.
    expect(p.json.today).toMatchObject({ status: 'ready', onPace: null, dailyMinutes: 45, exam: { id: 'neet-pg', date }, progress: { topicsDone: 1, week: 1 } });
    expect(p.json.today.session.topic).toMatchObject({ slug: 'community-acquired-pneumonia', noteMinutes: 12 });
    expect(p.json.today.session.reason).not.toMatch(/behind/);
    // Cancelling is not calling anything: the saved goal, Today and the history are as they were.
    expect(await profile()).toEqual(before.profile);
    expect(await today()).toEqual(before.today);
    expect(await goalRows()).toHaveLength(0);
  });

  it('the preview refuses what onboarding refuses, and an unchanged goal is not a change', async () => {
    const passed = await preview({ segment: 'pg', examId: 'neet-pg', targetDate: addDays(indiaToday(new Date()), -1) });
    expect(passed.json.error).toMatchObject({ code: 'VALIDATION_FAILED', message: 'The exam date must be in the future.' });
    expect((await preview({ segment: 'pg', examId: 'exit-exam' })).json.error.message).toBe('Exit exam is not an exam for PG aspirant.');
    expect((await preview({ segment: 'resident', residencyYear: null })).json.error.message).toBe('Choose your year of residency.');
    expect((await preview({ complete: true })).status).toBe(400);
    expect((await preview({ timezone: 'Asia/Kolkata' })).status).toBe(400);
    const same = await preview({});
    expect(same.json).toMatchObject({ changed: false, today: { onPace: false } });
  });

  it('confirms the switch: the goal is saved, Today re-plans, the taster stays finished, one history row', async () => {
    const date = addDays(indiaToday(new Date()), 250);
    const finishedAt = (await call('GET', `${FUO}/state`)).json.completedAt;
    const completedAt = (await profile()).completedAt;
    const r = await call('PUT', '/v1/path/profile', { segment: 'pg', examId: 'neet-pg', targetDate: date, dailyMinutes: 45, complete: true });
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json.profile).toMatchObject({ segment: 'pg', examId: 'neet-pg', targetDate: date, dailyMinutes: 45, step: 'done', completedAt });
    const t = await today();
    expect(t).toMatchObject({ status: 'ready', onPace: null, exam: { id: 'neet-pg' }, firstDay: false, progress: { topicsDone: 1, topicsTotal: 5, week: 1 } });
    expect(t.session.topic.slug).toBe('community-acquired-pneumonia');
    expect((await call('GET', `${FUO}/state`)).json.completedAt).toBe(finishedAt);
    const h = await history();
    expect(h).toHaveLength(1);
    expect(h[0]).toMatchObject({
      from: { segment: 'resident', residencyYear: 1, specialtyId: 'general-medicine', examId: 'exit-exam', dailyMinutes: 30 },
      to: { segment: 'pg', residencyYear: null, specialtyId: null, examId: 'neet-pg', targetDate: date, dailyMinutes: 45 },
      topicsFinished: 1,
    });
    const [row] = await sql`select plan_started_at, completed_at from path.profiles where doctor_id = ${doctorId}`;
    expect(row!.plan_started_at.getTime()).toBeGreaterThan(row!.completed_at.getTime());
    // One clock: the new plan starts exactly when the history says the goal changed.
    expect(row!.plan_started_at.toISOString()).toBe(h[0]!.changedAt);
  });

  it('saving the same goal again re-plans nothing and records nothing', async () => {
    const [before] = await sql`select plan_started_at from path.profiles where doctor_id = ${doctorId}`;
    expect((await call('PUT', '/v1/path/profile', { segment: 'pg', dailyMinutes: 45, complete: true })).status).toBe(200);
    const [after] = await sql`select plan_started_at from path.profiles where doctor_id = ${doctorId}`;
    expect(after!.plan_started_at).toEqual(before!.plan_started_at);
    expect(await goalRows()).toHaveLength(1);
  });

  it('ten days on the new plan pass without reading; changing only the daily time keeps the plan, so behind stays behind', async () => {
    await sql`update path.profiles set plan_started_at = plan_started_at - interval '10 days' where doctor_id = ${doctorId}`;
    const startOf = async () => (await sql`select plan_started_at from path.profiles where doctor_id = ${doctorId}`)[0]!.plan_started_at as Date;
    const started = await startOf();
    const behind = await today();
    expect(behind).toMatchObject({ onPace: false, dailyMinutes: 45 });
    // The preview says the plan keeps its start: Today is re-laid at 30 minutes from the same day, still behind.
    const p = await preview({ dailyMinutes: 30 });
    expect(p.json).toMatchObject({ changed: true, restarts: false, today: { onPace: false, dailyMinutes: 30, progress: { week: behind.progress.week } } });
    // 45 → 30 → 45 (with and without `complete`): saved, nothing recorded, the plan's start untouched.
    for (const body of [{ dailyMinutes: 30, complete: true }, { dailyMinutes: 45 }]) expect((await call('PUT', '/v1/path/profile', body)).status).toBe(200);
    expect(await startOf()).toEqual(started);
    expect(await goalRows()).toHaveLength(1);
    const back = await today();
    expect(back).toMatchObject({ onPace: false, dailyMinutes: 45, progress: behind.progress });
    expect(back.session.reason).toBe(behind.session.reason);
    expect(back.session.reason).toMatch(/behind/);
  });

  it('two switches at once both land, one after the other, and the history chains', async () => {
    const date = addDays(indiaToday(new Date()), 300);
    const [a, b] = await Promise.all([
      call('PUT', '/v1/path/profile', { targetDate: date, dailyMinutes: 60, complete: true }),
      call('PUT', '/v1/path/profile', { examId: 'ini-cet', complete: true }),
    ]);
    expect([a.status, b.status]).toEqual([200, 200]);
    expect(await profile()).toMatchObject({ segment: 'pg', examId: 'ini-cet', dailyMinutes: 60 });
    const h = await history();
    expect(h).toHaveLength(3);
    expect(h[0]!.from).toEqual(h[1]!.to); // the later switch started from the earlier one's goal
    expect(h[0]!.to).toMatchObject({ examId: 'ini-cet', dailyMinutes: 60 });
    expect(h[2]!.from.segment).toBe('resident');
    expect(h.map((c) => c.topicsFinished)).toEqual([0, 0, 1]); // nothing finished on the short-lived plans
  });

  it('a finished goal is never left half-made: with its exam retired, a partial save is refused and the switch fixes it once', async () => {
    await sql`update path.profiles set exam_id = 'retired-exam' where doctor_id = ${doctorId}`;
    expect(await today()).toBeNull(); // the app sends a finished doctor to the switch, not to onboarding
    const partial = await call('PUT', '/v1/path/profile', { dailyMinutes: 15 });
    expect(partial.json.error).toMatchObject({ code: 'VALIDATION_FAILED', message: 'Finish your goal and daily time first.' });
    expect(await goalRows()).toHaveLength(3);
    expect((await profile()).dailyMinutes).toBe(60);
    const fixed = await call('PUT', '/v1/path/profile', { examId: 'neet-pg', complete: true });
    expect(fixed.status, JSON.stringify(fixed.json)).toBe(200);
    expect(await goalRows()).toHaveLength(4);
    expect((await history())[0]).toMatchObject({ from: { examId: null }, to: { examId: 'neet-pg' } });
    expect(await today()).toMatchObject({ exam: { id: 'neet-pg' }, onPace: null });
  });

  it('another doctor sees none of it', async () => {
    expect(await history(other)).toEqual([]);
    expect((await call('POST', '/v1/path/switch/preview', { segment: 'pg' }, other)).json.error.code).toBe('VALIDATION_FAILED');
  });
});
