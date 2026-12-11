import { ApiCallError } from '@skillrx/api-client';
import { describe, expect, it } from 'vitest';
import { dateLabel, elapsedLabel, isOffline, isPaymentInvalid, subscribedLines } from './model';

const plan = { active: true, plan: 'yearly', planName: 'Yearly', periodEnd: new Date(2027, 11, 10, 12).toISOString(), source: 'store' as const, willRenew: true };

describe('subscribing', () => {
  it('the banner says the plan, and renews for a renewing store plan', () => {
    expect(dateLabel(plan.periodEnd)).toBe('10 Dec 2027');
    expect(subscribedLines(plan)).toEqual({ title: "You're on Yearly. Everything is open.", detail: 'Same on your tablet and the web · renews 10 Dec 2027' });
  });
  it('a web plan says when it is paid until; a cancelled store plan when it ends', () => {
    expect(subscribedLines({ ...plan, source: 'web', willRenew: false }).detail).toBe('Same on your tablet and the web · paid until 10 Dec 2027');
    expect(subscribedLines({ ...plan, willRenew: false }).detail).toBe('Same on your tablet and the web · open until 10 Dec 2027');
  });
  it('counts the pending check in minutes and seconds', () => {
    expect(elapsedLabel(42_000)).toBe('0:42');
    expect(elapsedLabel(125_400)).toBe('2:05');
  });
  it('tells a refused signature from a lost connection', () => {
    expect(isPaymentInvalid(new ApiCallError('PAYMENT_INVALID', 'x', 400, null))).toBe(true);
    expect(isOffline(new ApiCallError('NETWORK', 'x', 0, null))).toBe(true);
    expect(isOffline(new ApiCallError('PAYMENT_INVALID', 'x', 400, null))).toBe(false);
  });
});
