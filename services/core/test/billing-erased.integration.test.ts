import { randomUUID } from 'node:crypto';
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
type Method = 'GET' | 'POST';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const RC = 'rc-test-secret';
const run = String(Date.now()).slice(-8);
const payerPhone = `+91966${run.slice(1)}`;
const storePhone = `+91967${run.slice(1)}`;
const latePhone = `+91968${run.slice(1)}`;
const EMAIL = `asha-${run}@example.com`;
const CONTACT = '+919876543210';
const otx = `otx-gone-${run}`;
const DAY = 86_400_000;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let gateway: DevPaymentsAdapter;

const inject = (opts: { method: Method; url: string; payload?: string | object; headers?: Record<string, string> }) => app.getHttpAdapter().getInstance().inject(opts);
const call = async (method: Method, path: string, body: unknown, token: string) => {
  const res = await inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<{ token: string; id: string }> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  const token = (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
  return { token, id: (await call('GET', '/v1/me', undefined, token)).json.id as string };
};
/**
 * The account ends, by the doctor's own request (`POST /v1/account/deletion`). This app runs with no wait
 * (`ACCOUNT_DELETION_WINDOW_DAYS: 0`), so the request deletes the account in the same call; the doctor's access token
 * goes on verifying for its minutes.
 */
const endAccount = async (doctor: { token: string }) => {
  expect((await call('POST', '/v1/account/deletion', { requestId: randomUUID() }, doctor.token)).status).toBe(200);
};
/** A gateway webhook signed as the gateway signs it. The payment entity names the payer, as the gateway's does. */
const paymentHook = async (event: string, entity: Json, extra: Json = {}, eventId: string = randomUUID()) => {
  const raw = JSON.stringify({ entity: 'event', event, created_at: 1_765_000_000, payload: { payment: { entity: { ...entity, email: EMAIL, contact: CONTACT, vpa: 'asha@okbank', notes: { doctor_id: 'n/a' } } }, ...extra } });
  const res = await inject({
    method: 'POST',
    url: '/v1/billing/webhooks/razorpay',
    payload: raw,
    headers: { 'content-type': 'application/json', 'x-razorpay-event-id': eventId, 'x-razorpay-signature': hmacHex(DEV_PAYMENTS_SECRET, raw) },
  });
  return { status: res.statusCode, eventId };
};
/** A store webhook. The event names the app user and carries attributes about the person, as the store's can. */
const storeHook = async (type: string, appUserId: string | null, extra: Json = {}) => {
  const id = randomUUID();
  const event = {
    id,
    type,
    ...(appUserId ? { app_user_id: appUserId, original_app_user_id: appUserId, aliases: [appUserId] } : {}),
    product_id: 'skillrx_monthly',
    original_transaction_id: otx,
    event_timestamp_ms: Date.now(),
    store: 'PLAY_STORE',
    environment: 'PRODUCTION',
    subscriber_attributes: { $email: { value: EMAIL }, $phoneNumber: { value: CONTACT } },
    ...extra,
  };
  const res = await inject({ method: 'POST', url: '/v1/billing/webhooks/revenuecat', payload: { api_version: '1.0', event }, headers: { authorization: RC } });
  return { status: res.statusCode, eventId: id };
};
const outcomeOf = async (eventId: string) => (await sql`select outcome from billing.payment_events where event_id = ${eventId}`).map((e) => e.outcome as string);
const plansOf = (id: string) => sql`select plan, status, source, store, period_end, will_renew from billing.entitlements where doctor_id = ${id} order by created_at`;
const orderOf = async (orderId: string) => (await sql`select status, payment_id from billing.checkouts where order_id = ${orderId}`)[0];

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, DEV_CHECKOUT: true, REVENUECAT_WEBHOOK_SECRET: RC, ACCOUNT_DELETION_WINDOW_DAYS: 0 });
  gateway = app.get(PAYMENTS);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a web payment for an account that is gone opens no plan (account deletion, review M1)', () => {
  let payer = { token: '', id: '' };
  let order: Json = {};
  let captured = '';

  it('the doctor opens a checkout, and then the account ends', async () => {
    payer = await signIn(payerPhone);
    order = (await call('POST', '/v1/billing/checkout', { planId: 'monthly' }, payer.token)).json.checkout;
    expect(order.orderId).toBeTruthy();
    await endAccount(payer);
    expect((await call('GET', '/v1/me', undefined, payer.token)).status).toBe(401);
  });

  it('the token that outlives the account cannot open another order', async () => {
    const r = await call('POST', '/v1/billing/checkout', { planId: 'yearly' }, payer.token);
    expect([r.status, r.json.error.code]).toEqual([401, 'UNAUTHENTICATED']);
    expect((await sql`select count(*)::int as n from billing.checkouts where doctor_id = ${payer.id}`)[0]!.n).toBe(1);
  });

  it('a payment only authorised is not captured: the order stays open and nothing is taken', async () => {
    const r = await call('POST', '/v1/billing/checkout/verify', { orderId: order.orderId, paymentId: order.dev.paymentId, signature: order.dev.signature }, payer.token);
    expect(r.status).toBe(200);
    expect(r.json.entitlement.active).toBe(false);
    expect((await gateway.payment(order.dev.paymentId))?.status).toBe('authorized');
    expect(await orderOf(order.orderId)).toMatchObject({ status: 'open', payment_id: null });
    gateway.settle(order.orderId, { status: 'authorized', paymentId: order.dev.paymentId });
    expect((await call('GET', `/v1/billing/checkout/${order.orderId}`, undefined, payer.token)).json.status).toBe('open');
    expect((await gateway.payment(order.dev.paymentId))?.status).toBe('authorized');
  });

  it('a payment the gateway captured by itself marks the order paid, opens no plan, and is recorded as erased', async () => {
    gateway.setPayment(order.dev.paymentId, { status: 'captured', orderId: order.orderId, amountPaise: order.amountPaise, currency: 'INR' });
    const hook = await paymentHook('payment.captured', { id: order.dev.paymentId, order_id: order.orderId, amount: order.amountPaise, currency: 'INR', status: 'captured' });
    captured = hook.eventId;
    expect(hook.status).toBe(200);
    expect(await outcomeOf(captured)).toEqual(['erased']);
    expect(await orderOf(order.orderId)).toMatchObject({ status: 'paid', payment_id: order.dev.paymentId });
    expect(await plansOf(payer.id)).toHaveLength(0);
  });

  it('the event again, and the other proofs of the same payment, change nothing', async () => {
    const entity = { id: order.dev.paymentId, order_id: order.orderId, amount: order.amountPaise, currency: 'INR', status: 'captured' };
    expect((await paymentHook('payment.captured', entity, {}, captured)).status).toBe(200);
    const again = await paymentHook('order.paid', entity);
    expect(await outcomeOf(again.eventId)).toEqual(['already']);
    // Another payment of the same order, captured by the gateway: a second charge, recorded as such for the refund.
    const second = await paymentHook('payment.captured', { ...entity, id: `pay_second_${run}` });
    expect(await outcomeOf(second.eventId)).toEqual(['already_other']);
    expect(await orderOf(order.orderId)).toMatchObject({ status: 'paid', payment_id: order.dev.paymentId });
    expect((await call('GET', `/v1/billing/checkout/${order.orderId}`, undefined, payer.token)).json).toMatchObject({ status: 'paid', entitlement: { active: false } });
    expect(await outcomeOf(captured)).toEqual(['erased']);
    expect(await plansOf(payer.id)).toHaveLength(0);
  });

  it('support refunds it: the refund finds the order by its payment', async () => {
    const refund = await paymentHook(
      'refund.processed',
      { id: order.dev.paymentId, order_id: order.orderId, amount: order.amountPaise, amount_refunded: order.amountPaise, refund_status: 'full', status: 'captured' },
      { refund: { entity: { id: 'rfnd_gone', amount: order.amountPaise, payment_id: order.dev.paymentId, status: 'processed' } } },
    );
    expect(await outcomeOf(refund.eventId)).toEqual(['ended']);
    expect((await orderOf(order.orderId))!.status).toBe('refunded');
    expect(await plansOf(payer.id)).toHaveLength(0);
  });

  it('what is kept of the events names the order and the money, never the payer (review M2)', async () => {
    const rows = await sql`select type, payload from billing.payment_events where ref = ${order.orderId} order by received_at`;
    expect(rows.map((r) => r.type)).toEqual(['payment.captured', 'order.paid', 'payment.captured', 'refund.processed']);
    expect(rows[0]!.payload).toMatchObject({ event: 'payment.captured', orderId: order.orderId, paymentId: order.dev.paymentId, amount: order.amountPaise, currency: 'INR', status: 'captured', createdAt: 1_765_000_000 });
    expect(rows[3]!.payload).toMatchObject({ event: 'refund.processed', refundId: 'rfnd_gone', refundAmount: order.amountPaise, refundStatus: 'full' });
    const kept = JSON.stringify(rows.map((r) => r.payload));
    for (const personal of [EMAIL, '9876543210', 'okbank', 'notes', 'contact']) expect(kept).not.toContain(personal);
  });
});

describe('the store and an account that is gone (review M1, S7)', () => {
  let first = { token: '', id: '' };
  let second = { token: '', id: '' };
  const end = Date.now() + 20 * DAY;

  it('a living doctor buys in Google Play: the plan says which store', async () => {
    first = await signIn(storePhone);
    const hook = await storeHook('INITIAL_PURCHASE', first.id, { expiration_at_ms: end });
    expect(await outcomeOf(hook.eventId)).toEqual(['granted']);
    expect(await plansOf(first.id)).toMatchObject([{ plan: 'monthly', status: 'active', source: 'store', store: 'play_store', will_renew: true }]);
  });

  it('after the account ends the store still charges: the plan we hold is kept true to it, for nobody', async () => {
    await endAccount(first);
    const renewal = await storeHook('RENEWAL', first.id, { expiration_at_ms: end + 30 * DAY, event_timestamp_ms: Date.now() + 1000, store: undefined });
    expect(await outcomeOf(renewal.eventId)).toEqual(['extended']);
    const [plan] = await plansOf(first.id);
    expect((plan!.period_end as Date).getTime()).toBe(end + 30 * DAY);
    // The store is kept from the purchase when a later event does not say it.
    expect(plan!.store).toBe('play_store');
  });

  it('the person signs up again with the same number and restores: the transfer to the living account is applied', async () => {
    second = await signIn(storePhone);
    expect(second.id).not.toBe(first.id);
    const hook = await storeHook('TRANSFER', null, { transferred_from: [first.id], transferred_to: [second.id], product_id: undefined, original_transaction_id: undefined });
    expect(await outcomeOf(hook.eventId)).toEqual(['transferred']);
    expect(await plansOf(first.id)).toHaveLength(0);
    expect((await call('GET', '/v1/billing/entitlement', undefined, second.token)).json.entitlement).toMatchObject({ active: true, plan: 'monthly', source: 'store', willRenew: true });
  });

  it('a transfer to an account that is gone moves nothing', async () => {
    const hook = await storeHook('TRANSFER', null, { transferred_from: [second.id], transferred_to: [first.id], product_id: undefined, original_transaction_id: undefined });
    expect(await outcomeOf(hook.eventId)).toEqual(['erased']);
    expect(await plansOf(second.id)).toHaveLength(1);
  });

  it('a purchase that arrives after the account ended is recorded as erased, and the person who signs up again and restores gets the plan (PR 71 review M1)', async () => {
    const late = await signIn(latePhone);
    await endAccount(late);
    const lateOtx = `otx-late-${run}`;
    const bought = await storeHook('INITIAL_PURCHASE', late.id, { original_transaction_id: lateOtx, expiration_at_ms: Date.now() + 365 * DAY, store: 'APP_STORE' });
    expect(bought.status).toBe(200);
    expect(await outcomeOf(bought.eventId)).toEqual(['erased']);
    // Held for an id nobody can sign in as: it opens nothing, and it is what the transfer moves.
    expect(await plansOf(late.id)).toMatchObject([{ plan: 'monthly', status: 'active', source: 'store', store: 'app_store' }]);
    const back = await signIn(latePhone);
    expect((await call('GET', '/v1/billing/entitlement', undefined, back.token)).json.entitlement.active).toBe(false);
    const hook = await storeHook('TRANSFER', null, { transferred_from: [late.id], transferred_to: [back.id], product_id: undefined, original_transaction_id: undefined });
    expect(await outcomeOf(hook.eventId)).toEqual(['transferred']);
    expect((await call('GET', '/v1/billing/entitlement', undefined, back.token)).json.entitlement).toMatchObject({ active: true, plan: 'monthly', source: 'store', willRenew: true });
    // An event that still names the old id lands on the plan its new owner holds, as a living doctor's.
    const renewal = await storeHook('RENEWAL', late.id, { original_transaction_id: lateOtx, expiration_at_ms: Date.now() + 730 * DAY, event_timestamp_ms: Date.now() + 5000 });
    expect(await outcomeOf(renewal.eventId)).toEqual(['extended']);
    expect(await plansOf(late.id)).toHaveLength(0);
    expect(await plansOf(back.id)).toHaveLength(1);
  });

  it('what is kept of the store events holds no app user id, alias or attribute (review M2)', async () => {
    const rows = await sql`select type, payload from billing.payment_events where provider = 'revenuecat' and (doctor_id in (${first.id}, ${second.id}) or ref = ${otx}) order by received_at`;
    expect(rows.map((r) => r.type)).toEqual(['INITIAL_PURCHASE', 'RENEWAL', 'TRANSFER', 'TRANSFER']);
    expect(rows[0]!.payload).toMatchObject({ event: 'INITIAL_PURCHASE', store: 'PLAY_STORE', environment: 'PRODUCTION', productId: 'skillrx_monthly', originalTransactionId: otx, expirationAtMs: end });
    expect(rows[2]!.payload).toMatchObject({ event: 'TRANSFER', transferredFrom: 1, transferredTo: 1 });
    const kept = JSON.stringify(rows.map((r) => r.payload));
    for (const personal of [EMAIL, '9876543210', first.id, second.id, 'aliases', 'subscriber_attributes']) expect(kept).not.toContain(personal);
  });
});
