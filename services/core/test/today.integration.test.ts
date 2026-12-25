import { randomUUID } from 'node:crypto';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, readingDate, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ProgressService } from '../src/modules/learning/service/progress.service';
import { buildTestApp } from '../src/test-app';
import { pack, withoutPictures } from './fixtures/packs';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91988${run.slice(1)}`;
const doctorPhone = `+91987${run.slice(1)}`;
const otherPhone = `+91986${run.slice(1)}`;
// The narrative plans over General Surgery, so other suites' Medicine fixtures in the same database don't join its map.
const book = `today-book-${run}`;
const A = '/v1/admin/content';

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let other = '';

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
const today = async (token = doctor) => {
  const r = await call('GET', '/v1/today', undefined, token);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return r.json.today as Json;
};
/** Moves this doctor's finishes and path start back by `days`, as if they happened earlier (the clock is the server's). */
const back = async (days: number) => {
  const me = (await call('GET', '/v1/me')).json.id as string;
  await sql`update learning.completions set completed_at = completed_at - make_interval(days => ${days}) where doctor_id = ${me}`;
  await sql`update path.profiles set completed_at = completed_at - make_interval(days => ${days}) where doctor_id = ${me}`;
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  // Earlier runs' surgery topics, and the taster topic, start this run withdrawn (a disposable database).
  await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where slug in ('fever-of-unknown-origin', 'infective-endocarditis')
       or chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.specialty_id = 'general-surgery')`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  other = await signIn(otherPhone);
  await call('PATCH', '/v1/me', { displayName: 'Today Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Surgery fixture book', edition: '1e', shortLabel: 'SX1', specialtyId: 'general-surgery' }, admin);
  for (const [n, title, from, to] of [[20, 'Fever of Unknown Origin', 145, 151], [128, 'Infective Endocarditis', 1022, 1033]] as const)
    await call('PUT', `${A}/books/${book}/chapters/${n}`, { title, pages: { from, to } }, admin);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a resident goes from onboarding through the taster and the first win to Today, and Today moves on', () => {
  it('every route needs a signed-in doctor', async () => {
    expect((await call('GET', '/v1/today', undefined, '')).status).toBe(401);
    expect((await call('PUT', '/v1/path/reminder', {}, '')).status).toBe(401);
    expect((await call('POST', '/v1/messaging/devices', {}, '')).status).toBe(401);
    expect((await call('POST', '/v1/learning/topics/fever-of-unknown-origin/complete', {}, '')).status).toBe(401);
  });

  it('has no Today, and cannot set a reminder, before onboarding is finished', async () => {
    expect(await today()).toBeNull();
    const r = await call('PUT', '/v1/path/reminder', { time: '21:00', timezone: 'Asia/Kolkata', push: true, whatsapp: false });
    expect(r.json.error).toMatchObject({ code: 'VALIDATION_FAILED', message: 'Finish setting up your path first.' });
  });

  it('onboards: a first-year surgery resident, exit exam, 30 minutes; nothing published yet is an honest empty Today', async () => {
    await call('PATCH', '/v1/me', { displayName: 'Dr Priya' });
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'general-surgery' });
    expect((await call('PUT', '/v1/path/profile', { timezone: 'Mars/Olympus' })).json.error.code).toBe('VALIDATION_FAILED');
    // The device's zone rides with the finishing save, so days cut in the doctor's zone before any reminder.
    const done = await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Calcutta' });
    expect(done.json.profile).toMatchObject({ step: 'done', reminder: null, timezone: 'Asia/Kolkata', preview: { provisional: true } });
    const t = await today();
    expect(t).toMatchObject({ status: 'noTopics', session: null, next: null, firstDay: true, progress: { topicsDone: 0, topicsTotal: 0 } });
    expect(t.exam).toMatchObject({ id: 'exit-exam', name: 'Exit exam', date: done.json.profile.targetDate });
  });

  it('once doctors sign off notes, Today opens with the taster as the one session, with its reason and the countdown', async () => {
    await publish('infective-endocarditis');
    await publish('fever-of-unknown-origin');
    const t = await today();
    expect(t.status).toBe('ready');
    expect(t.date).toBe(readingDate(new Date(), 'Asia/Kolkata'));
    expect(t.session).toMatchObject({
      minutes: 12, // the taster's reading time, not the 30-minute day
      recall: null,
      questions: null,
      topic: { slug: 'fever-of-unknown-origin', taster: true, highYield: true, noteMinutes: 12, minutes: 12, checks: 6, chapter: { number: 20 } },
    });
    expect(t.session.topic.sections).toEqual(['What counts as FUO', 'The four causes', 'India vs the textbook', 'The work-up, step by step', 'When to treat blind']);
    expect(t.session.reason).toMatch(/^Your taster first/);
    // The note lies open (ADR-0045): its own first words, with the bold run to mark; not begun, so no place in it.
    expect(t.page).toMatchObject({ slug: 'fever-of-unknown-origin', left: null });
    expect(t.page.lead.map((r: Json) => r.text).join('')).toMatch(/^Classic FUO is fever above 38\.3/);
    expect(t.page.lead.some((r: Json) => r.key)).toBe(true);
    expect(t.progress).toMatchObject({ topicsDone: 0, topicsTotal: 2, percent: 0, week: 1 });
    expect(t.onPace).toBeNull();
    expect(t.exam.daysLeft).toBeGreaterThan(300);
  });

  it('the preview still uses the planned pass while the published notes are short of it', async () => {
    const p = (await call('GET', '/v1/path/profile')).json.profile;
    expect(p.preview.provisional).toBe(true);
    expect(p.preview.roundsByMinutes.find((r: Json) => r.minutes === 30).rounds).toBe(p.preview.rounds);
  });

  it('reads the taster: answers a quick check, cannot finish before reaching the end, then gets the first win', async () => {
    const L = '/v1/learning/topics/fever-of-unknown-origin';
    const place = (blockId: string) => call('PUT', `${L}/position`, { blockId, at: new Date().toISOString(), sentAt: new Date().toISOString() });
    expect((await call('POST', `${L}/attempts`, { attemptId: randomUUID(), questionId: 'q-fuo-widal', phase: 'note', chosen: 'B', confidence: 'sure' })).json.attempt.correct).toBe(true);
    expect((await call('POST', `${L}/attempts`, { attemptId: randomUUID(), questionId: 'q-fuo-pet', phase: 'note', chosen: 'B', confidence: 'guess' })).json.attempt.correct).toBe(false);
    expect((await call('GET', `${L}/state`)).json.completedAt).toBeNull();
    // No place saved, then a place halfway: not read, nothing recorded.
    const unread = await call('POST', `${L}/complete`, { readingSeconds: 60 });
    expect(unread.status).toBe(409);
    expect(unread.json.error.code).toBe('TOPIC_NOT_READ');
    expect((await place('b-fuo-neutropenic-pearl')).status).toBe(200);
    expect((await call('POST', `${L}/complete`, {})).json.error.code).toBe('TOPIC_NOT_READ');
    // The summary is read only: it shows the numbers without finishing anything.
    const before = await call('GET', `${L}/summary`);
    expect(before.json).toMatchObject({ completedAt: null, summary: { checks: 6, checksAnswered: 2, checksRight: 1 } });
    expect((await call('GET', `${L}/state`)).json.completedAt).toBeNull();
    // The reader saves its last block, then finishes.
    expect((await place('b-fuo-summary')).status).toBe(200);
    const first = await call('POST', `${L}/complete`, { readingSeconds: 15 * 60 });
    expect(first.status).toBe(200);
    expect(first.json).toMatchObject({ firstFinish: true, summary: { checks: 6, checksAnswered: 2, checksRight: 1 } });
    // Sections, as the reader's "In this note" lists them (the note's top-level headings), never its blocks (A3-03).
    expect(first.json.summary.sections).toBe(5);
    // Older builds read blocksRead without parsing the response: it still comes, with the section count.
    expect(first.json.summary.blocksRead).toBe(5);
    // Finishing again (a retry, a second device) keeps the first finish, and is not a first win again.
    const again = await call('POST', `${L}/complete`, { readingSeconds: 60 });
    expect(again.json).toMatchObject({ completedAt: first.json.completedAt, firstFinish: false });
    expect((await call('GET', `${L}/state`)).json.completedAt).toBe(first.json.completedAt);
    expect((await call('GET', `${L}/summary`)).json.completedAt).toBe(first.json.completedAt);
    expect((await call('POST', `${L}/complete`, { readingSeconds: 99999 })).status).toBe(400);
    expect((await call('POST', '/v1/learning/topics/not-a-topic/complete', {})).status).toBe(404);
    expect((await call('GET', '/v1/learning/topics/not-a-topic/summary')).status).toBe(404);
  });

  it('sets the reminder time in the doctor’s time zone, and refuses a zone the server does not know', async () => {
    expect((await call('PUT', '/v1/path/reminder', { time: '21:00', timezone: 'Mars/Olympus', push: true, whatsapp: false })).json.error.code).toBe('VALIDATION_FAILED');
    expect((await call('PUT', '/v1/path/reminder', { time: '9pm', timezone: 'Asia/Kolkata', push: true, whatsapp: false })).status).toBe(400);
    // A browser in India reports the legacy name; it is stored under the current one, and Today still answers.
    const legacy = await call('PUT', '/v1/path/reminder', { time: '21:00', timezone: 'Asia/Calcutta', push: true, whatsapp: false });
    expect(legacy.json.reminder.timezone).toBe('Asia/Kolkata');
    expect((await call('GET', '/v1/today')).status).toBe(200);
    const r = await call('PUT', '/v1/path/reminder', { time: '21:00', timezone: 'Asia/Kolkata', push: true, whatsapp: false });
    expect(r.json).toEqual({ reminder: { time: '21:00', timezone: 'Asia/Kolkata', push: true, whatsapp: false } });
    expect((await call('GET', '/v1/path/profile')).json.profile.reminder).toEqual(r.json.reminder);
    // A later goal save keeps the reminder.
    expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 30 })).json.profile.reminder.time).toBe('21:00');
  });

  it('changes the reminder, turns it off (keeping the zone), and sets it again', async () => {
    const later = await call('PUT', '/v1/path/reminder', { time: '06:30', timezone: 'Asia/Kolkata', push: false, whatsapp: true });
    expect(later.json.reminder).toEqual({ time: '06:30', timezone: 'Asia/Kolkata', push: false, whatsapp: true });
    expect((await call('PUT', '/v1/path/reminder', { off: false })).status).toBe(400);
    const off = await call('PUT', '/v1/path/reminder', { off: true });
    expect(off.json).toEqual({ reminder: null });
    const p = (await call('GET', '/v1/path/profile')).json.profile;
    expect(p).toMatchObject({ reminder: null, timezone: 'Asia/Kolkata' });
    const rows = await sql`select reminder_time, reminder_push, reminder_whatsapp from path.profiles where doctor_id = ${(await call('GET', '/v1/me')).json.id}`;
    expect(rows[0]).toEqual({ reminder_time: null, reminder_push: false, reminder_whatsapp: false });
    const again = await call('PUT', '/v1/path/reminder', { time: '21:00', timezone: 'Asia/Kolkata', push: true, whatsapp: false });
    expect(again.json.reminder.time).toBe('21:00');
  });

  it('allows push: the device token is kept, refreshed on a repeat, and moves to whoever signs in on that phone', async () => {
    const token = `ExponentPushToken[${run}-abc]`;
    const a = await call('POST', '/v1/messaging/devices', { platform: 'ios', token });
    expect(a.status).toBe(200);
    const b = await call('POST', '/v1/messaging/devices', { platform: 'ios', token });
    expect(b.json.device.id).toBe(a.json.device.id);
    expect(b.json.device.lastSeenAt >= a.json.device.lastSeenAt).toBe(true);
    expect((await call('POST', '/v1/messaging/devices', { platform: 'web', token })).status).toBe(400);
    expect((await call('POST', '/v1/messaging/devices', { platform: 'ios', token: 'not-an-expo-token-at-all' })).status).toBe(400);
    await call('POST', '/v1/messaging/devices', { platform: 'ios', token }, other);
    const rows = await sql`select d.doctor_id::text from messaging.push_devices d where token = ${token}`;
    expect(rows).toHaveLength(1);
    expect(rows[0]!.doctor_id).toBe((await call('GET', '/v1/me', undefined, other)).json.id);
  });

  it('back on Today: done for today, tomorrow’s topic offered, progress counted', async () => {
    const t = await today();
    expect(t.status).toBe('doneToday');
    expect(t.session).toBeNull();
    expect(t.next).toMatchObject({ slug: 'infective-endocarditis', taster: false, noteMinutes: 14 });
    expect(t.next.minutes).toBe(18); // 15 minutes on a 12-minute note: a 1.25 pace
    expect(t.firstDay).toBe(false);
    expect(t.page ?? null).toBeNull();
    expect(t.thisWeek.done).toMatchObject([{ on: t.date, notes: [{ slug: 'fever-of-unknown-origin' }] }]);
    expect(t.progress).toMatchObject({ topicsDone: 1, topicsTotal: 2, percent: 50 });
    expect(t.progress.chapters.map((c: Json) => [c.number, c.done, c.total])).toEqual([[20, 1, 1], [128, 0, 1]]);
    expect(t.week.days.find((d: Json) => d.date === t.date).active).toBe(true);
    expect(t.week.streak).toBe(1);
    expect(t.reminder).toMatchObject({ time: '21:00' });
  });

  it('the next day, Today is the next topic, on pace, with Rx’s reason; finishing it moves Today on', async () => {
    await back(1);
    const t = await today();
    expect(t.status).toBe('ready');
    expect(t.onPace).toBe(true);
    expect(t.session.topic).toMatchObject({ slug: 'infective-endocarditis', minutes: 18 });
    expect(t.session.reason).toMatch(/^High-yield for your [a-zA-Z ]+, so it comes first\.$/);
    const ie = '/v1/learning/topics/infective-endocarditis';
    expect((await call('POST', `${ie}/complete`, {})).json.error.code).toBe('TOPIC_NOT_READ');
    await call('PUT', `${ie}/position`, { blockId: 'b-ie-summary', at: new Date().toISOString(), sentAt: new Date().toISOString() });
    const done = await call('POST', `${ie}/complete`, { readingSeconds: 17 * 60 });
    expect(done.json.firstFinish).toBe(false); // the second topic: no first win
    const after = await today();
    expect(after.status).toBe('pathDone');
    expect(after.progress).toMatchObject({ topicsDone: 2, topicsTotal: 2, percent: 100 });
  });

  it('a topic withdrawn after it was planned leaves the map; Today never offers what learners cannot read', async () => {
    await call('POST', `${A}/topics/infective-endocarditis/withdraw`, { reason: 'Checking a dose.' }, admin);
    const t = await today();
    expect(t.progress).toMatchObject({ topicsDone: 1, topicsTotal: 1 });
    expect(t.status).toBe('pathDone');
  });

  it('another doctor’s Today is their own', async () => {
    expect(await today(other)).toBeNull();
  });

  it('a finish at 1:30 am counts for the evening before, on the week strip as in the plan (R1-44)', async () => {
    const me = (await call('GET', '/v1/me')).json.id as string;
    const tz = 'Asia/Kolkata';
    // 1:30 am, ten days ago: the reading day (it turns at 4 am) is the calendar day before.
    const morning = addDays(readingDate(new Date(), tz), -10);
    const evening = addDays(morning, -1);
    await sql`update learning.completions set completed_at = ${`${morning}T01:30:00+05:30`}::timestamptz where doctor_id = ${me} and topic_slug = 'infective-endocarditis'`;
    expect(await app.get(ProgressService).activeDates(me, tz, addDays(evening, -1), addDays(morning, 1))).toEqual([evening]);
    // A window that ends on that evening still holds it, though its moment falls on the next calendar day.
    expect(await app.get(ProgressService).activeDates(me, tz, evening, evening)).toEqual([evening]);
    expect(await app.get(ProgressService).activeDates(me, tz, morning, morning)).toEqual([]);
  });
});
