import type { Plan } from '@skillrx/contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { BOUGHT_IN_APP, figuresFor, footLines, monthlyFrom, planDetail, PRICE_WAIT_MS, renewalLine, serverFigures, storeFigures, storeName, storeOsOf, storeWords, trimZeroFraction, withTimeout } from './storeWords';

const yearly: Plan = { id: 'yearly', name: 'Yearly', period: 'year', priceInr: 3999, perMonthInr: 333, perDayInr: 11, recommended: true, note: 'Best value' };
const monthly: Plan = { id: 'monthly', name: 'Monthly', period: 'month', priceInr: 499, perMonthInr: 499, perDayInr: 17, recommended: false, note: 'Billed monthly, cancel any time' };
const storeYear = { priceString: '₹3,999.00', amount: 3999, currency: 'INR', perMonthString: '₹333.25' };

describe('store prices on the plans (R1-160 rule 1)', () => {
  it('drops a zero fraction only', () => {
    expect(trimZeroFraction('₹3,999.00')).toBe('₹3,999');
    expect(trimZeroFraction('3.999,00 €')).toBe('3.999 €');
    expect(trimZeroFraction('$39.99')).toBe('$39.99');
    expect(trimZeroFraction('₹499')).toBe('₹499');
  });
  it('a month of the store price: whole units from 100, cents below', () => {
    expect(monthlyFrom({ amount: 3999, currency: 'INR' })).toContain('333');
    expect(monthlyFrom({ amount: 3999, currency: 'INR' })).not.toMatch(/333[.,]/);
    expect(monthlyFrom({ amount: 39.99, currency: 'USD' })).toContain('3.33');
    expect(monthlyFrom({ amount: 0, currency: 'INR' })).toBeNull();
    expect(monthlyFrom({ amount: 10, currency: 'NOT A CODE' })).toBeNull();
  });
  it('the store figures are the store’s, never the server’s', () => {
    const f = storeFigures('year', { ...storeYear, priceString: '₹4,299.00', amount: 4299 });
    expect(f.price).toBe('₹4,299');
    expect(f.perMonth).toContain('358');
    expect(storeFigures('month', { priceString: '₹549.00', amount: 549, currency: 'INR', perMonthString: '₹549.00' })).toEqual({ price: '₹549', perMonth: null });
    // No usable amount: the store's own per-month string.
    expect(storeFigures('year', { ...storeYear, amount: 0 }).perMonth).toBe('₹333.25');
  });
  it('the server figures on the web and with no store product (rule 8)', () => {
    expect(serverFigures(yearly)).toEqual({ price: '₹3,999', perMonth: '₹333' });
    expect(serverFigures(monthly)).toEqual({ price: '₹499', perMonth: null });
  });
  it('per plan: bones while loading, the store’s, or none for a plan the store does not sell', () => {
    expect(figuresFor([yearly, monthly], { kind: 'loading' })).toEqual({ yearly: null, monthly: null });
    expect(figuresFor([yearly, monthly], { kind: 'server' }).yearly).toEqual({ price: '₹3,999', perMonth: '₹333' });
    const f = figuresFor([yearly, monthly], { kind: 'store', prices: { year: storeYear } });
    expect(f.yearly?.price).toBe('₹3,999');
    expect(f.monthly).toBeNull();
  });
  it('the plan’s quiet line', () => {
    expect(planDetail(yearly, { price: '₹3,999', perMonth: '₹333' })).toBe('₹333 a month, billed yearly');
    expect(planDetail(yearly, { price: '₹3,999', perMonth: null })).toBe('Billed yearly');
    expect(planDetail(monthly, { price: '₹499', perMonth: null })).toBe('Billed monthly, cancel any time');
  });
});

describe('the lines under the button (rules 3 and 10)', () => {
  it('the renewal line per store and period, at the store’s price', () => {
    expect(renewalLine('Yearly', 'year', '₹3,999', 'ios')).toBe('Yearly renews every year at ₹3,999 until you cancel. Cancel in your App Store subscriptions at least a day before it renews.');
    expect(renewalLine('Monthly', 'month', '₹499', 'android')).toBe('Monthly renews every month at ₹499 until you cancel. Cancel in Google Play subscriptions at least a day before it renews.');
  });
  it('apps: pay line, renewal and the links; web: pay line and bought in the app; nothing to buy: the built line', () => {
    expect(footLines({ canBuy: true, via: 'store', os: 'ios', renewal: 'R' })).toEqual({ lines: ['Paid through the App Store · the same plan works on the web', 'R'], links: true });
    expect(footLines({ canBuy: true, via: 'store', os: 'android', renewal: null }).lines).toEqual(['Paid through Google Play · the same plan works on the web']);
    expect(footLines({ canBuy: true, via: 'web', os: 'web', renewal: null })).toEqual({ lines: ['Secure web checkout · UPI or card · the same plan works in the app', BOUGHT_IN_APP], links: false });
    expect(footLines({ canBuy: false, via: 'store', os: 'ios', renewal: null })).toEqual({ lines: ['Plans can’t be bought in the app yet. Your free reading carries on every day until then.'], links: false });
  });
});

describe('the store’s words (rules 2, 4 to 7)', () => {
  it('names the store by platform', () => {
    expect(storeOsOf('ios')).toBe('ios');
    expect(storeOsOf('android')).toBe('android');
    expect(storeName('ios')).toBe('the App Store');
    expect(storeName('android')).toBe('Google Play');
  });
  it('iPhone and Android words', () => {
    const i = storeWords('ios');
    expect(i.gettingPrices).toBe('Getting prices from the App Store…');
    expect(i.unreachable).toEqual({ title: 'Couldn’t reach the App Store', body: 'Prices come from the App Store. Check your connection, then try again. Your place is saved.' });
    expect(i.checking).toBe('Checking the App Store…');
    expect(i.nothing).toEqual({ title: 'No SkillRx plan on this Apple ID', body: 'Bought it with another Apple ID? Sign in to that one in Settings, then restore again.' });
    expect(i.restoreFailed.title).toBe('Couldn’t check the App Store');
    const a = storeWords('android');
    expect(a.checking).toBe('Checking Google Play…');
    expect(a.nothing).toEqual({ title: 'No SkillRx plan on this Google account', body: 'Bought it with another Google account? Switch to it in Google Play, then restore again.' });
    expect(a.restoreFailed).toEqual({ title: 'Couldn’t check Google Play', body: 'Nothing was charged. Check your connection, then try again.' });
    expect(a.found.title).toBe('Found your plan. Opening it…');
  });
});

describe('the wait for the store (rule 2)', () => {
  afterEach(() => vi.useRealTimers());
  it('answers in time, or counts as not reached after 4 s, or on an error', async () => {
    vi.useFakeTimers();
    expect(PRICE_WAIT_MS).toBe(4000);
    const quick = withTimeout(Promise.resolve('prices'), PRICE_WAIT_MS, 'late');
    await expect(quick).resolves.toBe('prices');
    const slow = withTimeout(new Promise<string>(() => undefined), PRICE_WAIT_MS, 'late');
    vi.advanceTimersByTime(3_999);
    let settled = false;
    void slow.then(() => (settled = true));
    await Promise.resolve();
    expect(settled).toBe(false);
    vi.advanceTimersByTime(1);
    await expect(slow).resolves.toBe('late');
    await expect(withTimeout(Promise.reject(new Error('x')), PRICE_WAIT_MS, 'late')).resolves.toBe('late');
  });
});
