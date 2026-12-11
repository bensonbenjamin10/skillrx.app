import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { DEV_PAYMENTS_SECRET, DevPaymentsAdapter } from '../src/adapters/dev/dev-payments.adapter';
import { hmacHex } from '../src/adapters/razorpay/signatures';
import { PAYMENTS } from '../src/modules/billing';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const CODE = '424242';
const RC = 'rc-test-secret';
const run = String(Date.now()).slice(-8);
const adminPhone = `+9175${run}`;
const doctorPhone = `+9174${run}`;
const upiPhone = `+9173${run}`;
const storePhone = `+9172${run}`;
const otherPhone = `+9171${run}`;
const book = `sub-book-${run}`;
const slug = `sub-topic-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const A = '/v1/admin/content';
const L = `/v1/learning/topics/${slug}`;
const DAY = 86_400_000;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let gateway: DevPaymentsAdapter;
let doctor = '';
let doctorId = '';
let order: Json = {};

const inject = (opts: { method: Method; url: string; payload?: string | object; headers?: Record<string, string> }) => app.getHttpAdapter().getInstance().inject(opts);
const call = async (method: Method, path: string, body?: unknown, token = doctor) => {
  const res = await inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const put = (blockId: string, token = doctor) => {
  const now = new Date().toISOString();
  return call('PUT', `${L}/position`, { blockId, at: now, sentAt: now }, token);
};
const beat = (blockId: string) => call('POST', '/v1/meter/consume', { beatId: randomUUID(), topicSlug: slug, blockId, seconds: 30 });
const rewind = (s: number) => sql`update billing.meter_days set last_beat_at = now() - make_interval(secs => ${s}) where doctor_id = ${doctorId} and last_beat_at is not null`;
/** A gateway webhook, signed like the gateway signs it (HMAC over the exact bytes), or forged. */
const paymentHook = async (event: string, entity: Json, eventId = randomUUID(), forge = false) => {
  const raw = JSON.stringify({ entity: 'event', event, payload: event.startsWith('refund') ? { refund: { entity } } : { payment: { entity } } });
  const res = await inject({
    method: 'POST',
    url: '/v1/billing/webhooks/razorpay',
    payload: raw,
    headers: { 'content-type': 'application/json', 'x-razorpay-event-id': eventId, 'x-razorpay-signature': hmacHex(forge ? 'not-the-secret' : DEV_PAYMENTS_SECRET, raw) },
  });
  return res.statusCode;
};
const storeHook = async (type: string, appUserId: string, extra: Json = {}, auth = RC) => {
  const event = { id: extra.id ?? randomUUID(), type, app_user_id: appUserId, product_id: 'skillrx_monthly', original_transaction_id: `otx-${run}`, event_timestamp_ms: Date.now(), ...extra };
  const res = await inject({ method: 'POST', url: '/v1/billing/webhooks/revenuecat', payload: { api_version: '1.0', event }, headers: { authorization: auth } });
  return res.statusCode;
};
const entitlement = async (token = doctor) => (await call('GET', '/v1/billing/entitlement', undefined, token)).json;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  // Two free minutes a day, so the limit comes in a few beats; the dev gateway (local only) and a store webhook secret.
  app = await buildTestApp({ DATABASE_URL: url, DEV_VERIFICATION_CODE: CODE, ADMIN_PHONES: [adminPhone], FREE_READING_MINUTES: 2, DEV_CHECKOUT: true, REVENUECAT_WEBHOOK_SECRET: RC });
  gateway = app.get(PAYMENTS);
  const admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  doctorId = (await call('GET', '/v1/me')).json.id as string;
  await call('PATCH', '/v1/me', { displayName: 'Sub Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Sample Textbook', edition: '1e', shortLabel: 'SF1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin);
  const topic = structuredClone(fixture);
  topic.topic.slug = slug;
  topic.topic.book = book;
  const imported = await call('POST', `${A}/import`, topic, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  expect((await call('POST', `${A}/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin)).status).toBe(200);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a free doctor at the limit subscribes on the web, and the reader opens without a restart', () => {
  it('reaches the limit: a place past the stop is refused', async () => {
    expect((await put('b-definition')).status).toBe(200); // opens the day and charges up to a minute
    let m: Json = {};
    for (let i = 0; i < 6 && m.state !== 'limit'; i++) {
      await rewind(30);
      m = (await beat('b-definition')).json.meter;
    }
    expect(m).toMatchObject({ state: 'limit', stopBlockId: 'b-definition' });
    expect((await put('b-trap')).status).toBe(402);
  });

  it('sees checkout open and no plan; checkout and the webhooks need their own credentials', async () => {
    expect((await call('GET', '/v1/plans')).json.checkoutAvailable).toBe(true);
    expect(await entitlement()).toEqual({ entitlement: { active: false, plan: null, planName: null, periodEnd: null, source: null, willRenew: false }, pending: false });
    expect((await call('POST', '/v1/billing/checkout', { planId: 'yearly' }, '')).status).toBe(401);
    expect((await call('POST', '/v1/billing/checkout', { planId: 'lifetime' })).status).toBe(404);
  });

  it('opens a checkout for Yearly at the configured price, never the app’s', async () => {
    const r = await call('POST', '/v1/billing/checkout', { planId: 'yearly', amountPaise: 100 });
    expect(r.status).toBe(400); // unknown fields are refused
    order = (await call('POST', '/v1/billing/checkout', { planId: 'yearly' })).json.checkout;
    expect(order).toMatchObject({ provider: 'dev', planId: 'yearly', planName: 'Yearly', amountPaise: 399_900, currency: 'INR', keyId: 'dev' });
    expect(order.dev.signature).toMatch(/^[0-9a-f]{64}$/);
  });

  it('a forged signature is refused and grants nothing; another doctor cannot verify this order', async () => {
    const forged = await call('POST', '/v1/billing/checkout/verify', { orderId: order.orderId, paymentId: order.dev.paymentId, signature: '0'.repeat(64) });
    expect([forged.status, forged.json.error.code]).toEqual([400, 'PAYMENT_INVALID']);
    const swapped = await call('POST', '/v1/billing/checkout/verify', { orderId: order.orderId, paymentId: 'pay_someone_else', signature: order.dev.signature });
    expect(swapped.status).toBe(400);
    const other = await signIn(otherPhone);
    expect((await call('POST', '/v1/billing/checkout/verify', { orderId: order.orderId, paymentId: order.dev.paymentId, signature: order.dev.signature }, other)).status).toBe(404);
    expect((await call('GET', `/v1/billing/checkout/${order.orderId}`, undefined, other)).status).toBe(404);
    expect((await entitlement()).entitlement.active).toBe(false);
  });

  it('a valid signature grants Yearly at once; the meter is unlimited and the place past the stop is accepted', async () => {
    const r = await call('POST', '/v1/billing/checkout/verify', { orderId: order.orderId, paymentId: order.dev.paymentId, signature: order.dev.signature });
    expect(r.status).toBe(200);
    expect(r.json.entitlement).toMatchObject({ active: true, plan: 'yearly', planName: 'Yearly', source: 'web', willRenew: false });
    const days = (new Date(r.json.entitlement.periodEnd).getTime() - Date.now()) / DAY;
    expect(days).toBeGreaterThan(364);
    expect(days).toBeLessThan(367);
    expect((await call('GET', `/v1/meter/topics/${slug}`)).json.meter.state).toBe('unlimited');
    expect((await put('b-trap')).status).toBe(200);
    expect((await call('GET', `/v1/billing/checkout/${order.orderId}`)).json.status).toBe('paid');
  });

  it('a second verify, the gateway webhook and its redelivery change nothing; a forged webhook is refused', async () => {
    const before = (await entitlement()).entitlement.periodEnd;
    expect((await call('POST', '/v1/billing/checkout/verify', { orderId: order.orderId, paymentId: order.dev.paymentId, signature: order.dev.signature })).status).toBe(200);
    const id = randomUUID();
    const entity = { id: order.dev.paymentId, order_id: order.orderId, status: 'captured' };
    expect(await paymentHook('payment.captured', entity, id)).toBe(200);
    expect(await paymentHook('payment.captured', entity, id)).toBe(200);
    expect(await paymentHook('payment.captured', entity, randomUUID(), true)).toBe(401);
    expect((await entitlement()).entitlement.periodEnd).toBe(before);
    const rows = await sql`select count(*)::int as n from billing.entitlements where doctor_id = ${doctorId}`;
    const events = await sql`select outcome from billing.payment_events where event_id = ${id}`;
    expect(rows[0]!.n).toBe(1);
    expect(events.map((e) => e.outcome)).toEqual(['already']);
  });

  it('a refund ends the plan: the limit is back', async () => {
    expect(await paymentHook('refund.processed', { id: `rfnd_${run}`, payment_id: order.dev.paymentId })).toBe(200);
    expect((await entitlement()).entitlement.active).toBe(false);
    expect((await call('GET', `/v1/meter/topics/${slug}`)).json.meter.state).not.toBe('unlimited');
  });
});

describe('UPI pending, a failed payment, and a cancelled checkout', () => {
  let upi = '';
  beforeAll(async () => {
    upi = await signIn(upiPhone);
  });

  it('a payment in progress is pending until the gateway holds it paid; then the plan opens', async () => {
    const c = (await call('POST', '/v1/billing/checkout', { planId: 'monthly' }, upi)).json.checkout;
    expect((await call('GET', `/v1/billing/checkout/${c.orderId}`, undefined, upi)).json.status).toBe('open'); // closed: nothing paid
    gateway.settle(c.orderId, { status: 'pending' });
    expect((await call('GET', `/v1/billing/checkout/${c.orderId}`, undefined, upi)).json.status).toBe('pending');
    expect(await entitlement(upi)).toMatchObject({ pending: true, entitlement: { active: false } });
    gateway.settle(c.orderId, { status: 'paid', paymentId: c.dev.paymentId });
    const done = (await call('GET', `/v1/billing/checkout/${c.orderId}`, undefined, upi)).json;
    expect(done).toMatchObject({ status: 'paid', entitlement: { active: true, plan: 'monthly' } });
    const days = (new Date(done.entitlement.periodEnd).getTime() - Date.now()) / DAY;
    expect(days).toBeGreaterThan(27);
    expect(days).toBeLessThan(32);
    expect((await entitlement(upi)).pending).toBe(false);
  });

  it('paying again before the end extends the plan from its end', async () => {
    const end = new Date((await entitlement(upi)).entitlement.periodEnd as string);
    const c = (await call('POST', '/v1/billing/checkout', { planId: 'monthly' }, upi)).json.checkout;
    const r = await call('POST', '/v1/billing/checkout/verify', { orderId: c.orderId, paymentId: c.dev.paymentId, signature: c.dev.signature }, upi);
    expect(new Date(r.json.entitlement.periodEnd).getTime()).toBeGreaterThan(end.getTime() + 27 * DAY);
  });

  it('a failed payment (gateway webhook) reads as failed and grants nothing', async () => {
    const c = (await call('POST', '/v1/billing/checkout', { planId: 'yearly' })).json.checkout;
    expect(await paymentHook('payment.failed', { id: 'pay_failed', order_id: c.orderId, status: 'failed' })).toBe(200);
    expect((await call('GET', `/v1/billing/checkout/${c.orderId}`)).json.status).toBe('failed');
    expect((await entitlement()).entitlement.active).toBe(false);
  });
});

describe('store purchases arrive by the RevenueCat webhook', () => {
  let store = '';
  let storeId = '';
  beforeAll(async () => {
    store = await signIn(storePhone);
    storeId = (await call('GET', '/v1/me', undefined, store)).json.id as string;
  });
  const t = (days: number) => Date.now() + days * DAY;

  it('refuses a request without the shared secret', async () => {
    expect(await storeHook('INITIAL_PURCHASE', storeId, { expiration_at_ms: t(30) }, 'wrong')).toBe(401);
    expect((await entitlement(store)).entitlement.active).toBe(false);
  });

  it('a purchase grants; a renewal extends; a redelivery changes nothing', async () => {
    expect(await storeHook('INITIAL_PURCHASE', storeId, { expiration_at_ms: t(30), event_timestamp_ms: t(0) })).toBe(200);
    expect((await entitlement(store)).entitlement).toMatchObject({ active: true, plan: 'monthly', source: 'store', willRenew: true });
    const id = randomUUID();
    expect(await storeHook('RENEWAL', storeId, { id, expiration_at_ms: t(60), event_timestamp_ms: t(0) + 1000 })).toBe(200);
    const end = (await entitlement(store)).entitlement.periodEnd as string;
    expect(new Date(end).getTime()).toBeGreaterThan(t(59));
    expect(await storeHook('RENEWAL', storeId, { id, expiration_at_ms: t(90), event_timestamp_ms: t(0) + 2000 })).toBe(200);
    expect((await entitlement(store)).entitlement.periodEnd).toBe(end);
  });

  it('a cancellation keeps the plan to its period end; an expiration ends it', async () => {
    expect(await storeHook('CANCELLATION', storeId, { cancel_reason: 'UNSUBSCRIBE', event_timestamp_ms: t(0) + 3000 })).toBe(200);
    expect((await entitlement(store)).entitlement).toMatchObject({ active: true, willRenew: false });
    expect((await call('GET', `/v1/meter/topics/${slug}`, undefined, store)).json.meter.state).toBe('unlimited');
    expect(await storeHook('EXPIRATION', storeId, { event_timestamp_ms: t(0) + 4000 })).toBe(200);
    expect((await entitlement(store)).entitlement.active).toBe(false);
  });

  it('a refund by the store ends a running plan; an anonymous buyer is recorded and changes nothing', async () => {
    const tx = `otx-refund-${run}`;
    expect(await storeHook('INITIAL_PURCHASE', storeId, { original_transaction_id: tx, product_id: 'skillrx_yearly', expiration_at_ms: t(365) })).toBe(200);
    expect((await entitlement(store)).entitlement).toMatchObject({ active: true, plan: 'yearly' });
    expect(await storeHook('CANCELLATION', storeId, { original_transaction_id: tx, cancel_reason: 'CUSTOMER_SUPPORT', event_timestamp_ms: Date.now() + 5000 })).toBe(200);
    expect((await entitlement(store)).entitlement.active).toBe(false);
    const anon = randomUUID();
    expect(await storeHook('INITIAL_PURCHASE', '$RCAnonymousID:abc', { id: anon, expiration_at_ms: t(30) })).toBe(200);
    expect((await sql`select outcome from billing.payment_events where event_id = ${anon}`).map((e) => e.outcome)).toEqual(['no_doctor']);
  });
});
