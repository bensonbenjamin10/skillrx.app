import { ApiCallError } from '@skillrx/api-client';
import { describe, expect, it } from 'vitest';
import { dateLabel, elapsedLabel, isCheckoutScript, isOffline, isPaymentInvalid, isStorePlanActive, NOTICE_COPY, noticeFor, payLine, subscribedLines } from './model';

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
  it('loads the checkout script only from the checkout host over https (review L12)', () => {
    expect(isCheckoutScript('https://checkout.razorpay.com/v1/checkout.js')).toBe(true);
    for (const bad of ['http://checkout.razorpay.com/v1/checkout.js', 'https://checkout.razorpay.com.evil.example/x.js', 'https://evil.example/checkout.razorpay.com/v1/checkout.js', 'https://user@checkout.razorpay.com/x.js', 'https://checkout.razorpay.com:8443/x.js', 'javascript:alert(1)', 'nonsense'])
      expect(isCheckoutScript(bad)).toBe(false);
  });
  it('a store plan that renews refuses a web purchase with its own code', () => {
    expect(isStorePlanActive(new ApiCallError('STORE_PLAN_ACTIVE', 'x', 409, null))).toBe(true);
    expect(isStorePlanActive(new ApiCallError('CONFLICT', 'x', 409, null))).toBe(false);
  });
  it('shows UPI pending, a failed payment or a renewing store plan, and nothing for a closed checkout', () => {
    expect(noticeFor({ kind: 'pending' })).toBe('pending');
    expect(noticeFor({ kind: 'failed' })).toBe('failed');
    expect(noticeFor({ kind: 'storeActive' })).toBe('storeActive');
    for (const kind of ['idle', 'busy', 'done']) expect(noticeFor({ kind })).toBeNull();
    expect(NOTICE_COPY.pending.title).toBe('Waiting for your UPI app to confirm.');
    expect(NOTICE_COPY.failed.title).toBe("The payment didn't go through. You weren't charged.");
  });
});

describe('store purchase copy (ADR-0007)', () => {
  it('tells a store payment in progress from a UPI one', () => {
    expect(noticeFor({ kind: 'pending', via: 'store' })).toBe('storePending');
    expect(noticeFor({ kind: 'pending', via: 'web' })).toBe('pending');
    expect(noticeFor({ kind: 'busy' })).toBeNull();
  });
  it('says how this device pays', () => {
    expect(payLine(true, 'store', 'ios')).toMatch(/App Store/);
    expect(payLine(true, 'store', 'android')).toMatch(/Google Play/);
    expect(payLine(true, 'web', 'web')).toMatch(/UPI or card/);
    expect(payLine(false, 'store', 'ios')).toMatch(/can't be bought in the app yet/);
  });
});
