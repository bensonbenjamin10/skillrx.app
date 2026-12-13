import { describe, expect, it } from 'vitest';
import { accountPlan, type PaidPlan } from './account-plan';

const now = new Date('2026-12-13T08:00:00Z');
const day = (n: number) => new Date(now.getTime() + n * 86_400_000);
const plan = (p: Partial<PaidPlan>): PaidPlan => ({ plan: 'monthly', source: 'web', store: null, status: 'active', willRenew: false, periodStart: day(-5), periodEnd: day(25), ...p });

describe("the plan the delete screen speaks of", () => {
  it('is nothing for a doctor who paid for nothing, or whose plan is over', () => {
    expect(accountPlan([], now)).toBeNull();
    expect(accountPlan([plan({ periodEnd: day(-1) })], now)).toBeNull();
  });

  it('is the running web plan, paid until it ends', () => {
    expect(accountPlan([plan({})], now)).toEqual({ plan: 'monthly', source: 'web', store: null, willRenew: false, paidUntil: day(25) });
  });

  it('counts web plans bought one after another as one, paid until the last ends', () => {
    const queued = [plan({}), plan({ plan: 'yearly', periodStart: day(25), periodEnd: day(390) })];
    expect(accountPlan(queued, now)).toEqual({ plan: 'monthly', source: 'web', store: null, willRenew: false, paidUntil: day(390) });
  });

  it('a store plan that renews wins over a longer web plan: the store goes on charging', () => {
    const both = [plan({ plan: 'yearly', periodEnd: day(300) }), plan({ source: 'store', store: 'play_store', willRenew: true, periodEnd: day(20) })];
    expect(accountPlan(both, now)).toEqual({ plan: 'monthly', source: 'store', store: 'play_store', willRenew: true, paidUntil: day(20) });
  });

  it('a store plan that was cancelled in the store runs out and does not win', () => {
    const both = [plan({ plan: 'yearly', periodEnd: day(300) }), plan({ source: 'store', store: 'app_store', status: 'cancelled', willRenew: false, periodEnd: day(20) })];
    expect(accountPlan(both, now)).toMatchObject({ plan: 'yearly', source: 'web', paidUntil: day(300) });
    expect(accountPlan([both[1]!], now)).toEqual({ plan: 'monthly', source: 'store', store: 'app_store', willRenew: false, paidUntil: day(20) });
  });

  it('a store plan bought before the store was recorded has no store', () => {
    expect(accountPlan([plan({ source: 'store', store: null, willRenew: true })], now)).toMatchObject({ source: 'store', store: null, willRenew: true });
  });

  it('a grant alone is said as a grant', () => {
    expect(accountPlan([plan({ source: 'grant', periodEnd: day(10) })], now)).toEqual({ plan: 'monthly', source: 'grant', store: null, willRenew: false, paidUntil: day(10) });
  });

  it('a web plan beside a longer grant, or waiting behind one, is the one named: its time is what is lost (PR 73 review, L2)', () => {
    const beside = [plan({ source: 'grant', periodEnd: day(100) }), plan({ periodEnd: day(30) })];
    expect(accountPlan(beside, now)).toEqual({ plan: 'monthly', source: 'web', store: null, willRenew: false, paidUntil: day(30) });
    const behind = [plan({ source: 'grant', periodEnd: day(10) }), plan({ plan: 'yearly', periodStart: day(10), periodEnd: day(375) })];
    expect(accountPlan(behind, now)).toEqual({ plan: 'yearly', source: 'web', store: null, willRenew: false, paidUntil: day(375) });
  });

  it('a web plan waiting behind a store plan that was cancelled is the one named', () => {
    const rows = [plan({ source: 'store', store: 'app_store', status: 'cancelled', periodEnd: day(10) }), plan({ periodStart: day(10), periodEnd: day(40) })];
    expect(accountPlan(rows, now)).toMatchObject({ source: 'web', paidUntil: day(40) });
  });
});
