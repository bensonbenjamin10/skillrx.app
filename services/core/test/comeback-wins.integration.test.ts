import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { RemindersService } from '../src/modules/engagement';
import { PUSH, WHATSAPP, type PushMessage, type PushPort } from '../src/modules/messaging';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const phone = (n: number) => `+919${50 + n}${run.slice(1)}`; // 950… to 969…: mobile ranges
const book = `cw-book-${run}`;
const PART = 'Fixture diseases';
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const MIN = 60_000;

const pushed: PushMessage[] = [];
const fakePush: PushPort = { send: (ms) => (pushed.push(...ms), Promise.resolve(ms.map(() => ({ ok: true as const })))), receipts: () => Promise.resolve(new Map()) };

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
const slugA = `cw-a-${run}`;
const slugB = `cw-b-${run}`;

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
/** A zone where it is mid-day now, so a day back is mid-day too, far from the 4 am day turn. */
const calm = ['Asia/Kolkata', 'Europe/London', 'America/Los_Angeles', 'Asia/Tokyo', 'America/Sao_Paulo', 'Australia/Sydney'].find((z) => {
  const h = Number(hhmm(T0, z).slice(0, 2));
  return h >= 10 && h <= 19;
})!;
const daysAgo = (n: number) => new Date(T0.getTime() - n * 24 * 60 * MIN);

const doctors: Record<string, { access: string; id: string }> = {};
const token = (key: string) => `ExponentPushToken[cw${key}${run}]`;
/** A doctor with the reminder due five minutes ago, last seen (setting it) `seen` days ago. */
const make = async (key: string, n: number, seen: number, phoneForPush = true) => {
  const d = (doctors[key] = await signIn(phone(n)));
  await call('PATCH', '/v1/me', { displayName: `Asha ${key}` }, d.access);
  await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, d.access);
  expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 15, complete: true, timezone: calm }, d.access)).status).toBe(200);
  if (phoneForPush) expect((await call('POST', '/v1/messaging/devices', { platform: 'android', token: token(key) }, d.access)).status).toBe(200);
  expect((await call('PUT', '/v1/path/reminder', { time: hhmm(at(-5), calm), timezone: calm, push: true, whatsapp: false }, d.access)).status).toBe(200);
  await sql`update path.profiles set reminder_set_at = ${daysAgo(seen)} where doctor_id = ${d.id}`;
  return d;
};
const finish = (key: string, slug: string, ago: number) =>
  sql`insert into learning.completions (doctor_id, topic_slug, topic_version, reading_seconds, completed_at) values (${doctors[key]!.id}, ${slug}, 1, 600, ${daysAgo(ago)})`;
const rowOf = async (key: string) => (await sql`select kind, status, code, push_outcome from engagement.reminders where doctor_id = ${doctors[key]!.id} order by reading_day`)[0];
const pushOf = (key: string) => {
  const mine = pushed.filter((m) => m.to === token(key));
  expect(mine.length).toBeLessThanOrEqual(1);
  return mine[0];
};
const publish = async (slug: string, chapter: number, order: number) => {
  const d = structuredClone(fixture);
  d.topic.slug = slug;
  d.topic.book = book;
  d.topic.chapter = chapter;
  d.topic.order = order;
  const imported = await call('POST', '/v1/admin/content/import', d, admin);
  expect(imported.status).toBe(200);
  expect((await call('POST', `/v1/admin/content/topics/${slug}/publish`, { contentHash: imported.json!.draft.contentHash, note: 'Signed off.' }, admin)).status).toBe(200);
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  // A plan takes every live book of the subject (ADR-0040): what other suites left live in the same database is withdrawn.
  await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.specialty_id = 'obgyn')`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [phone(0)], LEARNER_WEB_URL: 'https://app.example.test' }, [{ token: PUSH, value: fakePush }, { token: WHATSAPP, value: null }]);
  admin = (await signIn(phone(0))).access;
  await call('PATCH', '/v1/me', { displayName: 'Cw Admin' }, admin);
  await call('PUT', `/v1/admin/content/books/${book}`, { title: 'Comeback Textbook', edition: '1e', shortLabel: 'CW1', specialtyId: 'obgyn' }, admin);
  // Chapter 1 is the whole of a part; chapter 2 sits in no part.
  expect((await call('PUT', `/v1/admin/content/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 }, part: PART }, admin)).status).toBe(200);
  expect((await call('PUT', `/v1/admin/content/books/${book}/chapters/2`, { title: 'More fixtures', pages: { from: 1, to: 50 } }, admin)).status).toBe(200);
  await publish(slugA, 1, 1);
  await publish(slugB, 2, 1);

  const seen: Array<[string, number]> = [['day3', 3], ['day5', 5], ['day7', 7], ['day8', 8], ['off3', 3], ['partJoin', 2], ['partAlone', 2], ['streak', 2], ['winsOff', 2]];
  for (const [n, [key, days]] of seen.entries()) await make(key, n + 1, days);
  await make('noPhone', seen.length + 1, 3, false);
  await sql`insert into engagement.nudge_settings (doctor_id, comeback) values (${doctors.off3!.id}, false)`;
  await sql`insert into engagement.nudge_settings (doctor_id, wins) values (${doctors.winsOff!.id}, false)`;
  // Yesterday she finished the last note of the part; B is still to read (partJoin), or read too (partAlone).
  for (const k of ['partJoin', 'partAlone', 'winsOff']) await finish(k, slugA, 1);
  for (const k of ['partAlone', 'winsOff']) await finish(k, slugB, 3);
  // Seven reading days in a row, the last of them yesterday.
  for (let k = 1; k <= 7; k++)
    await sql`insert into learning.attempts (id, doctor_id, topic_slug, topic_version, question_id, phase, chosen, confidence, correct, counted, answered_at)
      values (gen_random_uuid(), ${doctors.streak!.id}, ${slugB}, 1, ${`q-${k}`}, 'note', 'A', 'sure', true, false, ${daysAgo(k)})`;
  await app.get(RemindersService).tick(at(0));
});
afterAll(async () => {
  await call('POST', `/v1/admin/content/topics/${slugA}/withdraw`, { reason: 'Test over.' }, admin).catch(() => undefined);
  await call('POST', `/v1/admin/content/topics/${slugB}/withdraw`, { reason: 'Test over.' }, admin).catch(() => undefined);
  await app?.close();
  await sql?.end();
});

describe('comeback (R1-213, D-97): day 3 and day 7 away, instead of the reminder', () => {
  it('day 3 and day 7: "Pick up where you are", naming her next note, recorded as a comeback', async () => {
    for (const key of ['day3', 'day7']) {
      expect(pushOf(key)).toMatchObject({ title: 'Pick up where you are', data: { url: '/today' } });
      expect(pushOf(key)!.body).toMatch(/^One \d+-minute note is ready: /);
      expect(await rowOf(key)).toMatchObject({ kind: 'comeback', status: 'sent' });
    }
  });

  it('day 5 gets the daily reminder; past day 7 nothing goes', async () => {
    expect(pushOf('day5')).toMatchObject({ title: 'Your time with Rx' });
    expect(await rowOf('day5')).toMatchObject({ kind: 'reminder', status: 'sent' });
    expect(pushOf('day8')).toBeUndefined();
    expect(await rowOf('day8')).toMatchObject({ status: 'skipped', code: 'AWAY' });
  });

  it('day 3 with no phone for push: the reminder goes as before (on WhatsApp when chosen), not a lost comeback', async () => {
    expect(await rowOf('noPhone')).toMatchObject({ kind: 'reminder', push_outcome: 'NO_DEVICE' });
  });

  it('with comeback switched off, day 3 is a plain reminder', async () => {
    expect(pushOf('off3')).toMatchObject({ title: 'Your time with Rx' });
    expect(await rowOf('off3')).toMatchObject({ kind: 'reminder' });
  });
});

describe('wins (R1-213, D-97): a line in the reminder, or alone with nothing to do', () => {
  it('a part finished yesterday is a line at the head of the reminder push', async () => {
    expect(pushOf('partJoin')).toMatchObject({ title: 'Your time with Rx' });
    expect(pushOf('partJoin')!.body).toMatch(new RegExp(`^Part done: ${PART}\\. Dr Asha, today: `));
    expect(await rowOf('partJoin')).toMatchObject({ kind: 'reminder', status: 'sent' });
  });

  it('with nothing left to do, the win goes alone', async () => {
    expect(pushOf('partAlone')).toMatchObject({ title: `Part done: ${PART}`, body: 'You read its note.' });
    expect(await rowOf('partAlone')).toMatchObject({ kind: 'win', status: 'sent' });
  });

  it('a 7-day streak reached yesterday', async () => {
    expect(pushOf('streak')!.body).toMatch(/^A 7-day streak\. Dr Asha, today: /);
    expect(await rowOf('streak')).toMatchObject({ kind: 'reminder' });
  });

  it('wins off: nothing to do and no win to tell, so nothing goes', async () => {
    expect(pushOf('winsOff')).toBeUndefined();
    expect(await rowOf('winsOff')).toMatchObject({ status: 'skipped', code: 'NOTHING_TO_DO' });
  });

  it('the next day the win is not told again', async () => {
    await app.get(RemindersService).tick(at(24 * 60));
    const mine = pushed.filter((m) => m.to === token('partJoin'));
    expect(mine).toHaveLength(2);
    expect(mine[1]!.body).toMatch(/^Dr Asha, today: /);
    expect(pushed.filter((m) => m.to === token('partAlone'))).toHaveLength(1);
  });
});
