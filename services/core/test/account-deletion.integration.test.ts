import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, dateInZone, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AesGcmPhoneSealer } from '../src/adapters/crypto/aes-gcm-phone-sealer';
import { RemindersService } from '../src/modules/engagement';
import { AccountDeletionService } from '../src/modules/identity';
import { PUSH, WHATSAPP, type PushMessage, type PushPort, type WhatsAppPort } from '../src/modules/messaging';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

/**
 * Delete my account, walked as the doctor walks it (R1-43; the flow in docs/domains/identity.md, "Account
 * deletion"): a doctor who has used everything asks, is signed out everywhere, comes back and keeps the account, asks
 * again, and on the date the server deletes it by itself. Then the whole database is searched for her.
 */
type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const phone = (n: number) => `+9195${n}${run.slice(1)}`;
const book = `deletion-book-${run}`;
const slug = `deletion-note-${run}`;
// The website's waitlist keeps numbers with no account (ADR-0022): deleting her account takes hers off too.
const WAITLIST_KEY = Buffer.alloc(32, 9).toString('base64');
const sealer = new AesGcmPhoneSealer(WAITLIST_KEY);
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const MIN = 60_000;
const NAME = `Asha Deleteme${run}`;
/** What stays after an account is deleted, by design (test/erasure.integration.test.ts says why, table by table). */
const KEPT = ['billing.checkouts', 'billing.entitlements', 'billing.payment_events', 'identity.erasures'];

const pushed: PushMessage[] = [];
const fakePush: PushPort = { send: (ms) => (pushed.push(...ms), Promise.resolve(ms.map(() => ({ ok: true })))), receipts: () => Promise.resolve(new Map()) };
const fakeWhatsApp: WhatsAppPort = { sendReminder: () => Promise.resolve({ ok: true }), readStatus: () => null, readInbound: () => null };

let app: NestFastifyApplication;
let sql: postgres.Sql;
let deletion: AccountDeletionService;

const call = async (method: Method, path: string, body: unknown, token: string, headers: Record<string, string> = {}) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: { ...headers, ...(token ? { authorization: `Bearer ${token}` } : {}) } });
  return { status: res.statusCode, json: res.json() as Json, cookie: String(res.headers['set-cookie'] ?? '') };
};
const signIn = async (p: string): Promise<{ access: string; refresh: string; id: string; isNew: boolean }> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  const s = (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json;
  return { access: s.accessToken as string, refresh: s.refreshToken as string, id: s.doctor.id as string, isNew: s.doctor.isNew as boolean };
};
const ok = async (r: Promise<{ status: number; json: Json }>): Promise<Json> => {
  const res = await r;
  expect(res.status, JSON.stringify(res.json)).toBe(200);
  return res.json;
};
const code = (r: { status: number; json: Json }) => [r.status, r.json.error?.code];
const hhmm = (t: Date, tz: string) => new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(t);
const T0 = new Date(Math.floor(Date.now() / MIN) * MIN);
const at = (minutes: number) => new Date(T0.getTime() + minutes * MIN);
const pushToken = (who: string) => `ExponentPushToken[del${who}${run}]`;
const requestRow = async (id: string) => (await sql`select state, due_on::text, erase_after, request_id from identity.erasures where doctor_id = ${id}`)[0];
/** Every table with a row that holds any of these words anywhere in it: in a column of any name, or inside a JSON value. */
const mentions = async (...needles: string[]): Promise<string[]> => {
  const out: string[] = [];
  const tables = await sql`select table_schema || '.' || table_name as t from information_schema.tables where table_type = 'BASE TABLE' and table_schema not in ('pg_catalog', 'information_schema', 'drizzle') order by 1`;
  for (const { t } of tables) for (const n of needles) if (!out.includes(t as string) && (await sql`select 1 from ${sql(t as string)} x where x::text like ${`%${n}%`} limit 1`).length) out.push(t as string);
  return out;
};
/** A doctor who has set themselves up: a name, a profile, a device and a reminder at `minutes` from now. */
const setUp = async (n: number, name: string, minutes: number) => {
  const d = { ...(await signIn(phone(n))), phone: phone(n) };
  await ok(call('PATCH', '/v1/me', { displayName: name }, d.access));
  await ok(call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' }, d.access));
  await ok(call('PUT', '/v1/path/profile', { dailyMinutes: 15, complete: true, timezone: 'Asia/Kolkata' }, d.access));
  await ok(call('POST', '/v1/messaging/devices', { platform: 'android', token: pushToken(String(n)) }, d.access));
  await ok(call('PUT', '/v1/path/reminder', { time: hhmm(at(minutes), 'Asia/Kolkata'), timezone: 'Asia/Kolkata', push: true, whatsapp: false }, d.access));
  return d;
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [phone(0)], DEV_CHECKOUT: true, LEARNER_WEB_URL: 'https://app.example.test/', WAITLIST_KEY }, [{ token: PUSH, value: fakePush }, { token: WHATSAPP, value: fakeWhatsApp }]);
  deletion = app.get(AccountDeletionService);
  const admin = (await signIn(phone(0))).access;
  await ok(call('PATCH', '/v1/me', { displayName: 'Deletion Admin' }, admin));
  await ok(call('PUT', `/v1/admin/content/books/${book}`, { title: 'Deletion Textbook', edition: '1e', shortLabel: 'DL1', specialtyId: 'obgyn' }, admin));
  await ok(call('PUT', `/v1/admin/content/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin));
  const d = structuredClone(fixture);
  d.topic.slug = slug;
  d.topic.book = book;
  const imported = await ok(call('POST', '/v1/admin/content/import', d, admin));
  await ok(call('POST', `/v1/admin/content/topics/${slug}/publish`, { contentHash: imported.draft.contentHash, note: 'Signed off.' }, admin));
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

const listOnWebsite = (p: string) =>
  sql`insert into engagement.waitlist (phone_key, phone_sealed, specialty_id, consent_version) values (${sealer.find(p)}, ${sealer.seal(p)}, 'general-surgery', '2026-12-14') on conflict do nothing`;
const listed = async (p: string) => (await sql`select count(*)::int as n from engagement.waitlist where phone_key = ${sealer.find(p)}`)[0]!.n as number;

describe('a doctor deletes their account', () => {
  let asha = { access: '', refresh: '', id: '', isNew: false, phone: '' };
  let ravi = { access: '', refresh: '', id: '', isNew: false, phone: '' };
  let back = { access: '', refresh: '', id: '', isNew: false };
  let first: Json = {};
  let due = new Date(0);
  const today = dateInZone(new Date(), 'Asia/Kolkata');

  it('1. she has used SkillRx: a goal, a device, a reminder, reading, an answer, a save, a question to Rx, a plan', async () => {
    asha = await setUp(1, NAME, 10);
    ravi = await setUp(2, 'Ravi Stays', 10);
    const now = new Date().toISOString();
    const L = `/v1/learning/topics/${slug}`;
    await ok(call('PUT', `${L}/position`, { blockId: 'h-what', at: now, sentAt: now }, asha.access));
    await ok(call('POST', '/v1/meter/consume', { beatId: randomUUID(), topicSlug: slug, blockId: 'h-what', seconds: 30 }, asha.access));
    await ok(call('POST', `${L}/attempts`, { attemptId: randomUUID(), questionId: 'q-definition', phase: 'note', chosen: 'B', confidence: 'sure' }, asha.access));
    await ok(call('PUT', `/v1/saved/items/${randomUUID()}`, { topic: slug, kind: 'section', block: 'h-what' }, asha.access));
    await call('POST', '/v1/rx/ask', { askId: randomUUID(), question: 'What is a fixture?', topic: slug }, asha.access);
    const order = (await ok(call('POST', '/v1/billing/checkout', { planId: 'monthly' }, asha.access))).checkout;
    await ok(call('POST', '/v1/billing/checkout/verify', { orderId: order.orderId, paymentId: order.dev.paymentId, signature: order.dev.signature }, asha.access));
    const holds = await mentions(asha.id);
    for (const t of ['path.profiles', 'messaging.push_devices', 'learning.positions', 'learning.attempts', 'learning.saved_items', 'learning.rx_asks', 'billing.meter_days', 'billing.meter_beats', 'billing.entitlements', 'billing.checkouts', 'identity.refresh_tokens'])
      expect(holds, t).toContain(t);
  });

  it('2. the screen reads the window, the date a request would get, and her plan', async () => {
    const r = await ok(call('GET', '/v1/account/deletion', undefined, asha.access));
    expect(r).toMatchObject({ windowDays: 30, wouldBeDueOn: addDays(today, 30), request: null, duties: false, plan: { name: 'Monthly', source: 'web', store: null, willRenew: false } });
    expect(new Date(r.plan.paidUntil).getTime()).toBeGreaterThan(Date.now() + 27 * 86_400_000);
    expect((await ok(call('GET', '/v1/me', undefined, asha.access))).deletion).toBeNull();
    expect((await call('GET', '/v1/account/deletion', undefined, '')).status).toBe(401);
  });

  it('3. she asks: the request is recorded with its date, and every device is signed out', async () => {
    expect((await call('POST', '/v1/account/deletion', {}, asha.access)).status).toBe(400);
    const requestId = randomUUID();
    const r = await call('POST', '/v1/account/deletion', { requestId }, asha.access);
    expect(r.status).toBe(200);
    first = r.json;
    expect(first.dueOn).toBe(addDays(today, 30));
    expect(r.cookie).toContain('skillrx_refresh=;');
    expect(await requestRow(asha.id)).toMatchObject({ state: 'pending', due_on: first.dueOn, request_id: requestId });
    due = (await requestRow(asha.id))!.erase_after as Date;
    expect(due.toISOString()).toBe(`${first.dueOn}T12:00:00.000Z`);
    expect(code(await call('POST', '/v1/auth/refresh', { refreshToken: asha.refresh }, ''))).toEqual([401, 'UNAUTHENTICATED']);
    expect((await sql`select count(*)::int as n from identity.refresh_tokens where doctor_id = ${asha.id}`)[0]!.n).toBe(0);
    // The same ask again (its answer was lost), and an ask with another id, get the request that stands.
    expect((await ok(call('POST', '/v1/account/deletion', { requestId }, asha.access)))).toEqual(first);
    expect((await ok(call('POST', '/v1/account/deletion', { requestId: randomUUID() }, asha.access)))).toEqual(first);
    expect((await requestRow(asha.id))!.request_id).toBe(requestId);
  });

  it('4. nothing else has changed: her data, her device and her plan are there, and nothing more is sold to her', async () => {
    expect(await mentions(asha.id)).toEqual(expect.arrayContaining(['path.profiles', 'messaging.push_devices', 'learning.saved_items', 'billing.entitlements']));
    expect((await ok(call('GET', '/v1/account/deletion', undefined, asha.access))).request).toEqual({ ...first, daysLeft: 30 });
    expect(code(await call('POST', '/v1/billing/checkout', { planId: 'yearly' }, asha.access))).toEqual([409, 'ACCOUNT_CLOSING']);
  });

  it('5. no reminder is sent while the request stands; the next doctor gets theirs', async () => {
    await app.get(RemindersService).tick(at(10));
    expect(pushed.filter((m) => m.to === pushToken('2'))).toHaveLength(1);
    expect(pushed.filter((m) => m.to === pushToken('1'))).toEqual([]);
    expect((await sql`select count(*)::int as n from engagement.reminders where doctor_id = ${asha.id}`)[0]!.n).toBe(0);
  });

  it('6. she signs in again: the app is told to hold her on "Keep your account?"', async () => {
    back = await signIn(asha.phone);
    expect([back.id, back.isNew]).toEqual([asha.id, false]);
    expect((await ok(call('GET', '/v1/me', undefined, back.access))).deletion).toEqual({ ...first, daysLeft: 30 });
  });

  it('7. she keeps the account: the request is gone, and the reminder she missed still comes', async () => {
    expect(await ok(call('POST', '/v1/account/deletion/keep', undefined, back.access))).toEqual({ kept: true });
    expect(await requestRow(asha.id)).toBeUndefined();
    expect((await ok(call('GET', '/v1/me', undefined, back.access))).deletion).toBeNull();
    expect(await ok(call('POST', '/v1/account/deletion/keep', undefined, back.access))).toEqual({ kept: true });
    await app.get(RemindersService).tick(at(12));
    expect(pushed.filter((m) => m.to === pushToken('1'))).toHaveLength(1);
  });

  it('8. she asks again; before the date nothing is deleted, whatever runs', async () => {
    expect(await ok(call('POST', '/v1/account/deletion', { requestId: randomUUID() }, back.access))).toMatchObject({ dueOn: first.dueOn });
    // The tick sees every request in the database, so each step looks at her own row, never at the tick's counts.
    expect((await deletion.tick(new Date(due.getTime() - 1))).locked).toBe(false);
    expect(await requestRow(asha.id)).toMatchObject({ state: 'pending' });
    expect((await ok(call('GET', '/v1/me', undefined, back.access))).id).toBe(asha.id);
    // She and Ravi each asked the website to say when Surgery opens.
    for (const p of [asha.phone, ravi.phone]) await listOnWebsite(p);
    expect(await listed(asha.phone)).toBe(1);
  });

  it('9. on the date the server deletes her by itself: she is gone, her number is free, and her plan is logged', async () => {
    const out = vi.spyOn(process.stdout, 'write');
    const report = await deletion.tick(due);
    const logged = out.mock.calls.map((c) => String(c[0])).join('');
    out.mockRestore();
    expect(report.locked).toBe(false);
    expect(report.begun).toBeGreaterThanOrEqual(1);
    expect(logged).toContain('ERASED_WITH_PLAN');
    expect(logged).not.toContain(asha.phone);
    expect(await requestRow(asha.id)).toMatchObject({ state: 'erasing' });
    expect(code(await call('GET', '/v1/me', undefined, back.access))).toEqual([401, 'UNAUTHENTICATED']);
    expect(code(await call('GET', '/v1/account/deletion', undefined, back.access))).toEqual([410, 'ACCOUNT_DELETED']);
    expect(code(await call('POST', '/v1/account/deletion/keep', undefined, back.access))).toEqual([410, 'ACCOUNT_DELETED']);
    expect(code(await call('POST', '/v1/billing/checkout', { planId: 'yearly' }, back.access))).toEqual([401, 'UNAUTHENTICATED']);
    expect(code(await call('POST', '/v1/auth/refresh', { refreshToken: back.refresh }, ''))).toEqual([401, 'UNAUTHENTICATED']);
    // Her number is off the website's list too; Ravi's stays (ADR-0022, PHONE_ERASERS).
    expect(await listed(asha.phone)).toBe(0);
    expect(await listed(ravi.phone)).toBe(1);
    expect(logged).toContain('ERASURE_PHONE_FORGOTTEN');
  });

  it('10. nothing of her is left but the records kept on purpose, and those hold neither her number nor her name', async () => {
    const left = await mentions(asha.id);
    expect(left.filter((t) => !KEPT.includes(t))).toEqual([]);
    expect(left).toEqual(expect.arrayContaining(['billing.checkouts', 'billing.entitlements', 'identity.erasures']));
    expect(await mentions(asha.phone, NAME)).toEqual([]);
    expect(await mentions(ravi.id)).toEqual(expect.arrayContaining(['identity.doctors', 'path.profiles', 'messaging.push_devices', 'engagement.reminders']));
  });

  it('11. a phone whose token still has minutes to live writes a row; the second pass removes it and finishes', async () => {
    await ok(call('POST', '/v1/messaging/devices', { platform: 'android', token: pushToken('late') }, back.access));
    expect(await mentions(asha.id)).toContain('messaging.push_devices');
    await deletion.tick(new Date(due.getTime() + 19 * MIN));
    expect(await requestRow(asha.id)).toMatchObject({ state: 'erasing' });
    expect(await mentions(asha.id)).toContain('messaging.push_devices');
    expect((await deletion.tick(new Date(due.getTime() + 21 * MIN))).finished).toBeGreaterThanOrEqual(1);
    expect((await mentions(asha.id)).filter((t) => !KEPT.includes(t))).toEqual([]);
    expect(await requestRow(asha.id)).toMatchObject({ state: 'finished' });
    await deletion.tick(new Date(due.getTime() + 60 * MIN));
    expect(await requestRow(asha.id)).toMatchObject({ state: 'finished' });
  });

  it('12. the same number signs up as a new doctor, with nothing', async () => {
    const again = await signIn(asha.phone);
    expect(again.isNew).toBe(true);
    expect(again.id).not.toBe(asha.id);
    const me = await ok(call('GET', '/v1/me', undefined, again.access));
    expect(me).toMatchObject({ displayName: null, deletion: null });
    expect((await ok(call('GET', '/v1/account/deletion', undefined, again.access)))).toMatchObject({ request: null, plan: null });
    expect((await ok(call('GET', '/v1/saved', undefined, again.access))).items ?? []).toEqual([]);
    // A number listed again after the deletion is a new request, and later ticks leave it.
    await listOnWebsite(asha.phone);
    await deletion.tick(new Date(due.getTime() + 120 * MIN));
    expect(await listed(asha.phone)).toBe(1);
  });

  it('13. the doctor beside her lost nothing', async () => {
    expect((await ok(call('GET', '/v1/me', undefined, ravi.access)))).toMatchObject({ displayName: 'Ravi Stays', deletion: null });
    expect((await ok(call('POST', '/v1/auth/refresh', { refreshToken: ravi.refresh }, ''))).doctor.id).toBe(ravi.id);
  });
});
