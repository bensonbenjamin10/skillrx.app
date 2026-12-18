import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { NudgeReport, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RemindersService } from '../src/modules/engagement';
import { NudgeReportService } from '../src/modules/engagement/service/nudge-report.service';
import { PUSH, WHATSAPP, type PushMessage, type PushPort } from '../src/modules/messaging';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const phone = (n: number) => `+9196${n}${run.slice(1)}`; // 960… to 965…: mobile ranges (review M5)
const book = `nudge-book-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const MIN = 60_000;
const DAY = 24 * 60 * MIN;

const pushed: PushMessage[] = [];
const fakePush: PushPort = { send: (ms) => (pushed.push(...ms), Promise.resolve(ms.map(() => ({ ok: true as const })))), receipts: () => Promise.resolve(new Map()) };

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';

const call = async (method: Method, path: string, body: unknown, token: string) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.body ? (res.json() as Json) : null };
};
const signIn = async (p: string): Promise<{ access: string; id: string }> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  const s = (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json!;
  return { access: s.accessToken as string, id: s.doctor.id as string };
};
const hhmm = (t: Date, tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t);
const T0 = new Date(Math.floor(Date.now() / MIN) * MIN);
const at = (minutes: number) => new Date(T0.getTime() + minutes * MIN);
/** A zone where it is mid-day now, so the window crosses neither midnight nor the 4 am day turn. */
const calm = ['Asia/Kolkata', 'Europe/London', 'America/Los_Angeles', 'Asia/Tokyo', 'America/Sao_Paulo', 'Australia/Sydney'].find((z) => {
  const h = Number(hhmm(T0, z).slice(0, 2));
  return h >= 10 && h <= 19;
})!;

interface Doc {
  access: string;
  id: string;
}
const doctors: Record<string, Doc> = {};
const token = (key: string) => `ExponentPushToken[nudge${key}${run}]`;
const make = async (key: string, n: number) => {
  const d = (doctors[key] = await signIn(phone(n)));
  await call('PATCH', '/v1/me', { displayName: `Nudge ${key}` }, d.access);
  await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, d.access);
  expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 15, complete: true, timezone: calm }, d.access)).status).toBe(200);
  expect((await call('POST', '/v1/messaging/devices', { platform: 'android', token: token(key) }, d.access)).status).toBe(200);
  expect((await call('PUT', '/v1/path/reminder', { time: hhmm(at(-5), calm), timezone: calm, push: true, whatsapp: false }, d.access)).status).toBe(200);
  // Set two days ago, so the reminder is due today and she was last seen then.
  await sql`update path.profiles set reminder_set_at = now() - interval '2 days' where doctor_id = ${d.id}`;
  return d;
};
const rowOf = async (d: Doc) => (await sql`select id, status, code, opened_at from engagement.reminders where doctor_id = ${d.id}`)[0];
const pushesTo = (key: string) => pushed.filter((m) => m.to === token(key));

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [phone(0)], LEARNER_WEB_URL: 'https://app.example.test' }, [{ token: PUSH, value: fakePush }, { token: WHATSAPP, value: null }]);
  admin = (await signIn(phone(0))).access;
  await call('PATCH', '/v1/me', { displayName: 'Nudge Admin' }, admin);
  await call('PUT', `/v1/admin/content/books/${book}`, { title: 'Nudge Textbook', edition: '1e', shortLabel: 'NG1', specialtyId: 'obgyn' }, admin);
  await call('PUT', `/v1/admin/content/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin);
  const d = structuredClone(fixture);
  d.topic.slug = `nudge-a-${run}`;
  d.topic.book = book;
  d.topic.order = 1;
  const imported = await call('POST', '/v1/admin/content/import', d, admin);
  expect(imported.status).toBe(200);
  expect((await call('POST', `/v1/admin/content/topics/${d.topic.slug}/publish`, { contentHash: imported.json!.draft.contentHash, note: 'Signed off.' }, admin)).status).toBe(200);

  for (const [n, key] of ['paused', 'resumed', 'away', 'back', 'reader'].entries()) await make(key, n + 1);
  // Paused past the reminder's moment: not sent. Paused only until before it: sent.
  await sql`insert into engagement.nudge_settings (doctor_id, paused_until) values (${doctors.paused!.id}, ${at(60)}), (${doctors.resumed!.id}, ${at(-10)})`;
  // Ten days since the reminder was set, nothing studied or opened: away. The other opens the app today.
  for (const k of ['away', 'back']) await sql`update path.profiles set reminder_set_at = now() - interval '10 days' where doctor_id = ${doctors[k]!.id}`;
  expect((await call('POST', '/v1/engagement/opens', {}, doctors.back!.access)).status).toBe(204);
  // Ticked at the real minute (the reminders were due five minutes ago), so the report can see her reading after.
  await app.get(RemindersService).tick(at(0));
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('nudge rules (R1-211): pause, 7 days away, message ids, opens and the report', () => {
  it('a reminder due inside her pause is not claimed; a pause that ended before it lets it go', async () => {
    expect(pushesTo('paused')).toEqual([]);
    expect(await rowOf(doctors.paused!)).toBeUndefined();
    expect(pushesTo('resumed')).toHaveLength(1);
  });

  it('more than 7 days away: the day is skipped as AWAY; opening the app brings the reminder back', async () => {
    expect(pushesTo('away')).toEqual([]);
    expect(await rowOf(doctors.away!)).toMatchObject({ status: 'skipped', code: 'AWAY' });
    expect(pushesTo('back')).toHaveLength(1);
    expect(await rowOf(doctors.back!)).toMatchObject({ status: 'sent', code: 'REMINDER_SENT' });
  });

  it('the app says which message opened it: only her own sent message is marked, once', async () => {
    const reader = doctors.reader!;
    const mine = (await rowOf(reader))!.id as string;
    expect(pushesTo('reader')[0]!.data).toEqual({ url: '/today', m: mine });
    const theirs = (await rowOf(doctors.back!))!.id as string;
    expect((await call('POST', '/v1/engagement/opens', { message: theirs }, reader.access)).status).toBe(204);
    expect((await rowOf(doctors.back!))!.opened_at).toBeNull();
    expect((await call('POST', '/v1/engagement/opens', { message: mine }, reader.access)).status).toBe(204);
    const first = (await rowOf(reader))!.opened_at as Date;
    expect(first).toBeInstanceOf(Date);
    expect((await call('POST', '/v1/engagement/opens', { message: mine }, reader.access)).status).toBe(204);
    expect((await rowOf(reader))!.opened_at).toEqual(first);
    // A tap that comes while the message is still `sending` (its link is already out) counts too (review M2).
    const paused = doctors.paused!;
    const [sending] = await sql`insert into engagement.reminders (doctor_id, reading_day, due_at, status) values (${paused.id}, '2001-01-02', ${at(0)}, 'sending') returning id`;
    expect((await call('POST', '/v1/engagement/opens', { message: sending!.id }, paused.access)).status).toBe(204);
    expect((await sql`select opened_at from engagement.reminders where id = ${sending!.id}`)[0]!.opened_at).toBeInstanceOf(Date);
    expect((await call('POST', '/v1/engagement/opens', { message: 'not-an-id' }, reader.access)).status).toBe(400);
    expect((await call('POST', '/v1/engagement/opens', {}, '')).status).toBe(401);
    expect((await sql`select last_open_at from engagement.nudge_settings where doctor_id = ${reader.id}`)[0]!.last_open_at).toBeInstanceOf(Date);
  });

  it('the report counts sent, opened, studied within 6 hours and the skips, for admins only', async () => {
    const reader = doctors.reader!;
    // She reads within the hour of the message: a moved place in the note.
    const slug = `nudge-a-${run}`;
    const blocks = (await call('GET', `/v1/topics/${slug}`, undefined, reader.access)).json!.blocks as Json[];
    const now = new Date().toISOString();
    expect((await call('PUT', `/v1/learning/topics/${slug}/position`, { blockId: blocks[1]!.id, at: now, sentAt: now }, reader.access)).status).toBe(200);
    // The next tick stamps her study on the message while its 6-hour window is open.
    await app.get(RemindersService).tick(at(1));
    expect((await sql`select studied_at from engagement.reminders where doctor_id = ${reader.id}`)[0]!.studied_at).toBeInstanceOf(Date);
    const r = await app.get(NudgeReportService).report(1, at(2));
    const reminder = r.kinds.find((k) => k.kind === 'reminder')!;
    expect(reminder.sent).toBeGreaterThanOrEqual(3);
    expect(reminder.opened).toBeGreaterThanOrEqual(1);
    expect(reminder.studiedWithin6h).toBeGreaterThanOrEqual(1);
    expect(reminder.skipped.AWAY).toBeGreaterThanOrEqual(1);
    expect(r.kinds.map((k) => k.kind)).toEqual(['reminder', 'comeback', 'win']);
    const http = await call('GET', '/v1/admin/engagement/nudges?days=2', undefined, admin);
    expect(http.status).toBe(200);
    expect(NudgeReport.parse(http.json).days).toBe(2);
    expect(new Date(NudgeReport.parse(http.json).from).getTime()).toBeLessThan(Date.now() - 2 * DAY + MIN);
    expect((await call('GET', '/v1/admin/engagement/nudges', undefined, reader.access)).status).toBe(403);
    expect((await call('GET', '/v1/admin/engagement/nudges?days=0', undefined, admin)).status).toBe(400);
  });
});
