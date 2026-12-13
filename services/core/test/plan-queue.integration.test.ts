import { randomUUID } from 'node:crypto';
import { createDb, runMigrations, type DbHandle } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { StoreEvent } from '../src/modules/billing/domain/subscription';
import { DrizzleEntitlements } from '../src/modules/billing/repository/entitlements.repository';
import type { RecordedEvent } from '../src/modules/billing/repository/entitlements';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

const d = (s: string) => new Date(s);
const DAY = 86_400_000;
let handle: DbHandle;
let repo: DrizzleEntitlements;
let sql: postgres.Sql;

const rec = (doctorId: string | null, ref: string | null, provider: RecordedEvent['provider'] = 'dev'): RecordedEvent => ({ provider, eventId: randomUUID(), type: 'test', doctorId, ref, payload: {} });

/** A web purchase of a month by `doctorId` at `now`: a checkout, its payment, and the grant. Returns the order id. */
async function buy(doctorId: string, now: Date): Promise<{ orderId: string; paymentId: string }> {
  const orderId = `order_${randomUUID()}`;
  const paymentId = `pay_${randomUUID()}`;
  await repo.createCheckout({ orderId, doctorId, plan: 'monthly', amountPaise: 49_900, currency: 'INR', provider: 'dev' });
  expect(await repo.grantWeb({ orderId, paymentId, period: 'month', now })).toBe('granted');
  return { orderId, paymentId };
}
const refund = (p: { orderId: string; paymentId: string }, now: Date) => repo.reverseWeb({ ...p, full: true, now, event: rec(null, p.orderId) });
const plan = async (ref: string) => {
  const [r] = await sql`select doctor_id, status, period_start, period_end, anchor_day from billing.entitlements where external_ref = ${ref}`;
  return { doctorId: r!.doctor_id as string, status: r!.status as string, start: r!.period_start as Date, end: r!.period_end as Date, anchorDay: r!.anchor_day as number | null };
};
const storeEvent = (doctorId: string, ref: string, over: Partial<StoreEvent>): StoreEvent => ({
  eventId: randomUUID(),
  type: 'INITIAL_PURCHASE',
  kind: 'purchase',
  doctorId,
  productId: 'skillrx_monthly',
  ref,
  periodEnd: null,
  at: new Date(),
  sandbox: false,
  transferredFrom: [],
  transferredTo: [],
  store: null,
  summary: {},
  ...over,
});
const store = (e: StoreEvent, now: Date) => repo.applyStore(e, 'monthly', now, rec(e.doctorId, e.ref, 'revenuecat'));

beforeAll(async () => {
  await runMigrations(url);
  handle = createDb(url, { max: 2 });
  repo = new DrizzleEntitlements(handle);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
});
afterAll(async () => {
  await handle?.close();
  await sql?.end();
});

describe('a refund moves the web plans queued after it (review round 2, M1, L4)', () => {
  it('A 1 Jan–1 Feb, B queued 1 Feb–1 Mar, A refunded 20 Jan: B runs 20 Jan–17 Feb; a month bought then runs 17 Feb–17 Mar', async () => {
    const doctor = randomUUID();
    const a = await buy(doctor, d('2027-01-01T00:00:00Z'));
    const b = await buy(doctor, d('2027-01-05T00:00:00Z'));
    expect(await plan(b.orderId)).toMatchObject({ start: d('2027-02-01T00:00:00Z'), end: d('2027-03-01T00:00:00Z'), anchorDay: 1 });
    expect(await refund(a, d('2027-01-20T00:00:00Z'))).toBe('ended');
    expect(await plan(a.orderId)).toMatchObject({ status: 'refunded', end: d('2027-01-20T00:00:00Z'), anchorDay: 20 });
    expect(await plan(b.orderId)).toMatchObject({ status: 'active', start: d('2027-01-20T00:00:00Z'), end: d('2027-02-17T00:00:00Z'), anchorDay: 17 });
    const c = await buy(doctor, d('2027-01-21T00:00:00Z'));
    expect(await plan(c.orderId)).toMatchObject({ start: d('2027-02-17T00:00:00Z'), end: d('2027-03-17T00:00:00Z'), anchorDay: 17 });
  });

  it('a web plan queued after a store plan (not on from the refunded one) stays where it is', async () => {
    const doctor = randomUUID();
    const a = await buy(doctor, d('2027-01-01T00:00:00Z'));
    expect(await store(storeEvent(doctor, `otx-${randomUUID()}`, { at: d('2027-01-02T00:00:00Z'), periodEnd: d('2027-03-01T00:00:00Z') }), d('2027-01-02T00:00:00Z'))).toBe('granted');
    const b = await buy(doctor, d('2027-01-03T00:00:00Z'));
    expect(await plan(b.orderId)).toMatchObject({ start: d('2027-03-01T00:00:00Z'), end: d('2027-04-01T00:00:00Z') });
    expect(await refund(a, d('2027-01-20T00:00:00Z'))).toBe('ended');
    expect(await plan(b.orderId)).toMatchObject({ start: d('2027-03-01T00:00:00Z'), end: d('2027-04-01T00:00:00Z'), anchorDay: 1 });
  });

  it('a queue on from the refunded plan never moves into a store plan that covers the time cut', async () => {
    const doctor = randomUUID();
    const a = await buy(doctor, d('2027-01-01T00:00:00Z'));
    const b = await buy(doctor, d('2027-01-02T00:00:00Z'));
    // A store plan bought 10 Jan to 25 Jan covers part of the time a refund on 20 Jan cuts from A.
    await store(storeEvent(doctor, `otx-${randomUUID()}`, { at: d('2027-01-10T00:00:00Z'), periodEnd: d('2027-01-25T00:00:00Z') }), d('2027-01-10T00:00:00Z'));
    expect(await refund(a, d('2027-01-20T00:00:00Z'))).toBe('ended');
    // B moves up only to the store plan's end: 25 Jan, by 7 days.
    expect(await plan(b.orderId)).toMatchObject({ start: d('2027-01-25T00:00:00Z'), end: d(new Date(Date.parse('2027-03-01T00:00:00Z') - 7 * DAY).toISOString()), anchorDay: 22 });
  });
});

describe('only a transfer moves a store plan between doctors (review round 2, L3)', () => {
  it('a late pre-transfer event for the old doctor is stale; a later one changes the plan but never its doctor', async () => {
    const [from, to] = [randomUUID(), randomUUID()];
    const ref = `otx-${randomUUID()}`;
    const t0 = d('2027-01-01T00:00:00Z');
    expect(await store(storeEvent(from, ref, { at: t0, periodEnd: d('2027-02-01T00:00:00Z') }), t0)).toBe('granted');
    expect(await repo.transferStore([from], to, d('2027-01-10T00:00:00Z'), d('2027-01-10T00:00:01Z'), rec(to, null, 'revenuecat'))).toBe('transferred');
    expect(await plan(ref)).toMatchObject({ doctorId: to });
    // Sent before the transfer, delivered after it.
    const late = storeEvent(from, ref, { type: 'RENEWAL', kind: 'renewal', at: d('2027-01-05T00:00:00Z'), periodEnd: d('2027-03-01T00:00:00Z') });
    expect(await store(late, d('2027-01-11T00:00:00Z'))).toBe('stale');
    expect(await plan(ref)).toMatchObject({ doctorId: to, end: d('2027-02-01T00:00:00Z') });
    // An event after the transfer that still names the old doctor applies to the plan, which stays with the new one.
    const after = storeEvent(from, ref, { type: 'RENEWAL', kind: 'renewal', at: d('2027-01-12T00:00:00Z'), periodEnd: d('2027-03-01T00:00:00Z') });
    expect(await store(after, d('2027-01-12T00:00:00Z'))).toBe('extended');
    expect(await plan(ref)).toMatchObject({ doctorId: to, end: d('2027-03-01T00:00:00Z') });
  });
});
