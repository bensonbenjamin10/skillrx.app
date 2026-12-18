import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AI, type AiPort } from '../src/modules/ai';
import { RemindersService } from '../src/modules/engagement';
import { RxLines } from '../src/modules/engagement/service/rx-lines.service';
import { PUSH, WHATSAPP, type PushMessage, type PushPort } from '../src/modules/messaging';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

const CODE = '000000';
const run = String(Date.now()).slice(-8);
const phone = (n: number) => `+919${80 + n}${run.slice(1)}`; // 980…: a mobile range
const book = `rxline-book-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const MIN = 60_000;
const pushed: PushMessage[] = [];
const fakePush: PushPort = { send: (ms) => (pushed.push(...ms), Promise.resolve(ms.map(() => ({ ok: true as const })))), receipts: () => Promise.resolve(new Map()) };
// The model writes one refused template and one good one for every kind of day.
const TEMPLATES = ['Do not lose your streak: {topic}.', 'Hello {name}. A small step today: {topic}, about {time}.'];
const prompts: string[] = [];
// The model answers only once the test lets it, so the first tick provably goes out before any line is written.
let release!: () => void;
const written = new Promise<void>((r) => (release = r));
const fakeAi: AiPort = {
  generate: async (r) => {
    prompts.push(r.prompt);
    await written;
    return { ok: true, text: JSON.stringify({ lines: TEMPLATES }), model: 'fake', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } };
  },
  embed: () => Promise.resolve({ ok: false, code: 'AI_NOT_CONFIGURED' }),
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
const T0 = new Date(Math.floor(Date.now() / MIN) * MIN);
const at = (m: number) => new Date(T0.getTime() + m * MIN);
const hhmm = (t: Date, tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t);
const calm = ['Asia/Kolkata', 'Europe/London', 'America/Los_Angeles', 'Asia/Tokyo', 'America/Sao_Paulo', 'Australia/Sydney'].find((z) => {
  const h = Number(hhmm(T0, z).slice(0, 2));
  return h >= 10 && h <= 19;
})!;
const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body: unknown, token: string) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.body ? (res.json() as Json) : null };
};
const token = (n: number) => `ExponentPushToken[rxline${n}${run}]`;
const make = async (n: number, minutes: number) => {
  await call('POST', '/v1/auth/start', { phone: phone(n) }, '');
  const s = (await call('POST', '/v1/auth/verify', { phone: phone(n), code: CODE, termsVersion: TERMS_VERSION }, '')).json!;
  const access = s.accessToken as string;
  await call('PATCH', '/v1/me', { displayName: 'Meera Rao' }, access);
  await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, access);
  expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 15, complete: true, timezone: calm }, access)).status).toBe(200);
  expect((await call('POST', '/v1/messaging/devices', { platform: 'android', token: token(n) }, access)).status).toBe(200);
  expect((await call('PUT', '/v1/path/reminder', { time: hhmm(at(minutes), calm), timezone: calm, push: true, whatsapp: false }, access)).status).toBe(200);
  await sql`update path.profiles set reminder_set_at = now() - interval '1 day' where doctor_id = ${s.doctor.id as string}`;
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, NUDGE_AI_LINES: 'on', ADMIN_PHONES: [phone(0)], LEARNER_WEB_URL: 'https://app.example.test' }, [
    { token: PUSH, value: fakePush },
    { token: WHATSAPP, value: null },
    { token: AI, value: fakeAi },
  ]);
  // Her own published note, so her Today has a topic whatever else the database holds (a fresh CI database has none).
  await call('POST', '/v1/auth/start', { phone: phone(0) }, '');
  const admin = (await call('POST', '/v1/auth/verify', { phone: phone(0), code: CODE, termsVersion: TERMS_VERSION }, '')).json!.accessToken as string;
  await call('PATCH', '/v1/me', { displayName: 'Line Admin' }, admin);
  await call('PUT', `/v1/admin/content/books/${book}`, { title: 'Line Textbook', edition: '1e', shortLabel: 'LN1', specialtyId: 'obgyn' }, admin);
  await call('PUT', `/v1/admin/content/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin);
  const d = structuredClone(fixture);
  d.topic.slug = `rxline-${run}`;
  d.topic.book = book;
  d.topic.order = 1;
  const imported = await call('POST', '/v1/admin/content/import', d, admin);
  expect(imported.status).toBe(200);
  expect((await call('POST', `/v1/admin/content/topics/${d.topic.slug}/publish`, { contentHash: imported.json!.draft.contentHash, note: 'Signed off.' }, admin)).status).toBe(200);
  await make(1, -10);
  await make(2, -5);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe("Rx's line through the tick (R1-214, ADR-0030)", () => {
  it('the first tick of the day sends the fixed words and writes the templates in the background', async () => {
    // Only doctor 1 is due yet (doctor 2's minute is ahead of this tick's moment).
    await app.get(RemindersService).tick(at(-8));
    release();
    await app.get(RxLines).settled();
    const mine = pushed.filter((m) => m.to === token(1));
    expect(mine).toHaveLength(1);
    expect(mine[0]!.body).toMatch(/^Dr Meera, today: /);
    expect(prompts.length).toBeGreaterThan(0);
    expect(prompts.join('\n')).not.toMatch(/Meera/);
  });

  it('once written, the next reminder carries Rx’s line, her facts filled by the server; the refused template is never used', async () => {
    await app.get(RemindersService).tick(at(0));
    const mine = pushed.filter((m) => m.to === token(2));
    expect(mine).toHaveLength(1);
    expect(mine[0]!.title).toBe('Your time with Rx');
    expect(mine[0]!.body).toMatch(/^Hello Dr Meera\. A small step today: .+, about \d+ min\.$/);
  });
});
