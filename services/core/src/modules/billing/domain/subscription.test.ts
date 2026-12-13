import { describe, expect, it } from 'vitest';
import { addPeriod, applyStoreEvent, webPeriod, type StoreEntitlement, type StoreEvent } from './subscription';

const d = (s: string) => new Date(s);

describe('period math', () => {
  it('adds calendar months and years in UTC, clamped to the month end, keeping the time', () => {
    expect(addPeriod(d('2026-12-11T05:30:00Z'), 'month').toISOString()).toBe('2027-01-11T05:30:00.000Z');
    expect(addPeriod(d('2026-12-11T05:30:00Z'), 'year').toISOString()).toBe('2027-12-11T05:30:00.000Z');
    expect(addPeriod(d('2027-01-31T10:00:00Z'), 'month').toISOString()).toBe('2027-02-28T10:00:00.000Z');
    expect(addPeriod(d('2028-01-31T10:00:00Z'), 'month').toISOString()).toBe('2028-02-29T10:00:00.000Z');
    expect(addPeriod(d('2028-02-29T10:00:00Z'), 'year').toISOString()).toBe('2029-02-28T10:00:00.000Z');
    expect(addPeriod(d('2027-03-31T10:00:00Z'), 'month').toISOString()).toBe('2027-04-30T10:00:00.000Z');
  });
  it('a web purchase starts now, or when the open plans end (paying early queues it)', () => {
    const now = d('2026-12-11T00:00:00Z');
    expect(webPeriod(now, null, 'month')).toEqual({ start: now, end: d('2027-01-11T00:00:00Z'), anchorDay: 11 });
    expect(webPeriod(now, { end: d('2026-12-01T00:00:00Z'), anchorDay: 1 }, 'month')).toMatchObject({ start: now, anchorDay: 11 });
    expect(webPeriod(now, { end: d('2027-01-11T00:00:00Z'), anchorDay: null }, 'year')).toEqual({ start: d('2027-01-11T00:00:00Z'), end: d('2028-01-11T00:00:00Z'), anchorDay: 11 });
  });
  it('keeps the anchor day across renewals by hand: 31 Jan → 28 Feb → 31 Mar → 30 Apr (review L11)', () => {
    const first = webPeriod(d('2027-01-31T10:00:00Z'), null, 'month');
    expect(first).toEqual({ start: d('2027-01-31T10:00:00Z'), end: d('2027-02-28T10:00:00Z'), anchorDay: 31 });
    const second = webPeriod(d('2027-02-01T00:00:00Z'), { end: first.end, anchorDay: first.anchorDay }, 'month');
    expect(second).toEqual({ start: d('2027-02-28T10:00:00Z'), end: d('2027-03-31T10:00:00Z'), anchorDay: 31 });
    const third = webPeriod(d('2027-02-02T00:00:00Z'), { end: second.end, anchorDay: second.anchorDay }, 'month');
    expect(third.end).toEqual(d('2027-04-30T10:00:00Z'));
    expect(addPeriod(d('2027-02-28T10:00:00Z'), 'month')).toEqual(d('2027-03-28T10:00:00Z')); // without the anchor, the day drifts
  });
  it('keeps the anchor only while the tail ends on it; a tail moved off it anchors on its own end (review round 2, M1)', () => {
    // A plan moved earlier by a refund: 20 Jan–17 Feb with its old anchor 1 would give 17 Feb–1 Mar (12 days).
    expect(webPeriod(d('2027-01-21T00:00:00Z'), { end: d('2027-02-17T00:00:00Z'), anchorDay: 1 }, 'month')).toEqual({
      start: d('2027-02-17T00:00:00Z'),
      end: d('2027-03-17T00:00:00Z'),
      anchorDay: 17,
    });
    // Anchor 1 and a tail ending 28 Feb would otherwise give 28 Feb–1 Apr (two months).
    expect(webPeriod(d('2027-02-01T00:00:00Z'), { end: d('2027-02-28T00:00:00Z'), anchorDay: 1 }, 'month').end).toEqual(d('2027-03-28T00:00:00Z'));
    // Clamped: anchor 30 on 28 Feb is on the anchor, and kept.
    expect(webPeriod(d('2027-02-01T00:00:00Z'), { end: d('2027-02-28T00:00:00Z'), anchorDay: 30 }, 'month')).toMatchObject({ end: d('2027-03-30T00:00:00Z'), anchorDay: 30 });
  });
});

const ev = (kind: StoreEvent['kind'], at: string, periodEnd: string | null = null): StoreEvent => ({
  eventId: `e-${kind}-${at}`,
  type: kind.toUpperCase(),
  kind,
  doctorId: 'doc',
  productId: 'skillrx_monthly',
  ref: 'otx',
  periodEnd: periodEnd ? d(periodEnd) : null,
  at: d(at),
  sandbox: false,
  transferredFrom: [],
  transferredTo: [],
  store: null,
  summary: {},
});
const now = d('2027-01-20T00:00:00Z');
const running: StoreEntitlement = {
  plan: 'monthly',
  status: 'active',
  periodStart: d('2026-12-11T00:00:00Z'),
  periodEnd: d('2027-02-11T00:00:00Z'),
  willRenew: true,
  lastEventAt: d('2027-01-11T00:00:00Z'),
  store: null,
};

describe('store events', () => {
  it('a first purchase grants to the store period end', () => {
    const r = applyStoreEvent(null, ev('purchase', '2026-12-11T00:00:00Z', '2027-01-11T00:00:00Z'), 'monthly', now);
    expect(r).toMatchObject({ change: 'write', outcome: 'granted', next: { plan: 'monthly', status: 'active', periodEnd: d('2027-01-11T00:00:00Z'), willRenew: true } });
  });
  it('the plan keeps the store it was bought in: said by the purchase, kept when a later event does not say', () => {
    const bought = applyStoreEvent(null, { ...ev('purchase', '2026-12-11T00:00:00Z', '2027-01-11T00:00:00Z'), store: 'play_store' }, 'monthly', now);
    expect(bought).toMatchObject({ next: { store: 'play_store' } });
    const held = { ...running, store: 'play_store' as const };
    expect(applyStoreEvent(held, ev('renewal', '2027-02-11T00:00:00Z', '2027-03-11T00:00:00Z'), 'monthly', now)).toMatchObject({ next: { store: 'play_store' } });
    expect(applyStoreEvent(held, ev('cancel', '2027-01-15T00:00:00Z'), null, now)).toMatchObject({ next: { store: 'play_store' } });
    expect(applyStoreEvent(running, { ...ev('renewal', '2027-02-11T00:00:00Z', '2027-03-11T00:00:00Z'), store: 'app_store' }, 'monthly', now)).toMatchObject({ next: { store: 'app_store' } });
  });
  it('a renewal extends; it never shortens', () => {
    expect(applyStoreEvent(running, ev('renewal', '2027-02-11T00:00:00Z', '2027-03-11T00:00:00Z'), 'monthly', now)).toMatchObject({ outcome: 'extended', next: { periodEnd: d('2027-03-11T00:00:00Z') } });
    expect(applyStoreEvent(running, ev('renewal', '2027-01-12T00:00:00Z', '2027-01-15T00:00:00Z'), 'monthly', now)).toMatchObject({ outcome: 'updated', next: { periodEnd: running.periodEnd } });
  });
  it('a cancellation keeps the plan open to its period end, without renewal; uncancelling renews again', () => {
    const c = applyStoreEvent(running, ev('cancel', '2027-01-15T00:00:00Z'), null, now);
    expect(c).toMatchObject({ outcome: 'cancelled', next: { status: 'cancelled', periodEnd: running.periodEnd, willRenew: false } });
    if (c.change !== 'write') throw new Error('expected a write');
    expect(applyStoreEvent(c.next, ev('uncancel', '2027-01-16T00:00:00Z', '2027-02-11T00:00:00Z'), 'monthly', now)).toMatchObject({ next: { status: 'active', willRenew: true } });
  });
  it('an expiration or a refund ends it now', () => {
    expect(applyStoreEvent(running, ev('expire', '2027-01-19T00:00:00Z'), null, now)).toMatchObject({ outcome: 'ended', next: { status: 'expired', periodEnd: now } });
    expect(applyStoreEvent(running, ev('expire', '2027-01-19T00:00:00Z', '2027-01-18T00:00:00Z'), null, now)).toMatchObject({ next: { periodEnd: d('2027-01-18T00:00:00Z') } });
    expect(applyStoreEvent(running, ev('refund', '2027-01-19T00:00:00Z'), null, now)).toMatchObject({ next: { status: 'refunded', periodEnd: now, willRenew: false } });
  });
  it('an older event than the last applied changes nothing; a billing issue or an unknown type changes nothing', () => {
    expect(applyStoreEvent(running, ev('expire', '2027-01-01T00:00:00Z'), null, now)).toEqual({ change: 'none', why: 'stale' });
    expect(applyStoreEvent(running, ev('billing_issue', '2027-01-19T00:00:00Z'), null, now)).toEqual({ change: 'none', why: 'ignored' });
    expect(applyStoreEvent(running, ev('ignored', '2027-01-19T00:00:00Z'), null, now)).toEqual({ change: 'none', why: 'ignored' });
  });
  it('a cancellation or expiration for a subscription never seen changes nothing; a purchase with no period is not granted', () => {
    expect(applyStoreEvent(null, ev('cancel', '2027-01-19T00:00:00Z'), null, now)).toEqual({ change: 'none', why: 'unknown_subscription' });
    expect(applyStoreEvent(null, ev('purchase', '2027-01-19T00:00:00Z'), 'monthly', now)).toEqual({ change: 'none', why: 'no_period' });
  });
  it('a product not in the plans configuration opens nothing; a known plan can still be cancelled (review L9)', () => {
    expect(applyStoreEvent(null, ev('purchase', '2027-01-19T00:00:00Z', '2027-02-19T00:00:00Z'), null, now)).toEqual({ change: 'none', why: 'unknown_product' });
    expect(applyStoreEvent(running, ev('renewal', '2027-02-11T00:00:00Z', '2027-03-11T00:00:00Z'), null, now)).toEqual({ change: 'none', why: 'unknown_product' });
    expect(applyStoreEvent(running, ev('cancel', '2027-01-15T00:00:00Z'), null, now)).toMatchObject({ outcome: 'cancelled' });
  });
});
