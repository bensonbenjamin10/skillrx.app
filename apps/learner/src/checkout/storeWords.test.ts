import type { Plan } from '@skillrx/contracts';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dateLabel } from './model';
import { BOUGHT_IN_APP, defaultChoice, figuresFor, footLines, heldPlanLine, monthlyFrom, planDetail, plansOnSale, PRICE_WAIT_MS, renewalLine, serverFigures, storeFigures, storeName, storeOsOf, storeWords, trimZeroFraction, waitingFoot, withTimeout } from './storeWords';

const yearly: Plan = { id: 'yearly', name: 'Yearly', period: 'year', priceInr: 3999, perMonthInr: 333, perDayInr: 11, recommended: true, note: 'Best value' };
const monthly: Plan = { id: 'monthly', name: 'Monthly', period: 'month', priceInr: 499, perMonthInr: 499, perDayInr: 17, recommended: false, note: 'Cancel any time' };
const storeYear = { priceString: '₹3,999.00', amount: 3999, currency: 'INR', perMonthString: '₹333.25' };

describe('store prices on the plans (R1-160 rule 1)', () => {
  it('drops a zero fraction only', () => {
    expect(trimZeroFraction('₹3,999.00')).toBe('₹3,999');
    expect(trimZeroFraction('3.999,00 €')).toBe('3.999 €');
    expect(trimZeroFraction('$39.99')).toBe('$39.99');
    expect(trimZeroFraction('₹499')).toBe('₹499');
    // Indian grouping: only the fraction goes, never a lakh group (L1).
    expect(trimZeroFraction('₹1,00,000.00')).toBe('₹1,00,000');
    expect(trimZeroFraction('$1,000.00')).toBe('$1,000');
  });
  it('a month of the store price: whole units from 100, cents below', () => {
    expect(monthlyFrom({ amount: 3999, currency: 'INR' })).toContain('333');
    expect(monthlyFrom({ amount: 3999, currency: 'INR' })).not.toMatch(/333[.,]/);
    expect(monthlyFrom({ amount: 39.99, currency: 'USD' })).toContain('3.33');
    expect(monthlyFrom({ amount: 0, currency: 'INR' })).toBeNull();
    expect(monthlyFrom({ amount: 10, currency: 'NOT A CODE' })).toBeNull();
  });
  it('a month is formatted in the app’s own locale, with the currency’s own minor units (M3)', () => {
    // Never the device's locale: the rupee sign leads, as the store's price does.
    expect(monthlyFrom({ amount: 3999, currency: 'INR' })).toBe('₹333');
    // A currency with no minor units never gains decimals.
    expect(monthlyFrom({ amount: 980, currency: 'JPY' })).not.toMatch(/[.,]\d/);
    expect(monthlyFrom({ amount: 980, currency: 'JPY' })).toContain('82');
  });
  it('the store figures are the store’s, never the server’s', () => {
    const f = storeFigures('year', { ...storeYear, priceString: '₹4,299.00', amount: 4299 });
    expect(f.price).toBe('₹4,299');
    // The store's own per-month string first (M3).
    expect(f.perMonth).toBe('₹333.25');
    expect(storeFigures('year', { ...storeYear, perMonthString: '₹358.00', amount: 4299 }).perMonth).toBe('₹358');
    expect(storeFigures('month', { priceString: '₹549.00', amount: 549, currency: 'INR', perMonthString: '₹549.00' })).toEqual({ price: '₹549', perMonth: null });
    // No per-month string from the store: worked out from its amount and currency.
    expect(storeFigures('year', { ...storeYear, perMonthString: null, amount: 4299 }).perMonth).toBe('₹358');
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
    // The board's words, whatever the server's note says (U4).
    expect(planDetail(monthly, { price: '₹499', perMonth: null })).toBe('Billed monthly, cancel any time');
  });
  it('a plan the store does not sell is left out, and the choice moves to a sold one (M4, U5)', () => {
    expect(plansOnSale([yearly, monthly], { year: storeYear }).map((p) => p.id)).toEqual(['yearly']);
    expect(plansOnSale([yearly, monthly], { month: storeYear }).map((p) => p.id)).toEqual(['monthly']);
    expect(plansOnSale([yearly, monthly], null).map((p) => p.id)).toEqual(['yearly', 'monthly']);
    expect(defaultChoice([yearly, monthly], null)).toBe('yearly');
    expect(defaultChoice([monthly], null)).toBe('monthly');
    expect(defaultChoice([monthly], 'yearly')).toBe('monthly');
    expect(defaultChoice([yearly, monthly], 'monthly')).toBe('monthly');
    expect(defaultChoice([], null)).toBeNull();
  });
  it('a plan the store does not bill is drawn as its line, not sold over (H1)', () => {
    const end = '2027-12-11T06:00:00.000Z';
    expect(heldPlanLine({ planName: 'Yearly', source: 'web', periodEnd: end })).toBe(`Yearly · paid until ${dateLabel(end)}`);
    expect(heldPlanLine({ planName: 'Monthly', source: 'grant', periodEnd: end })).toBe(`Monthly · open until ${dateLabel(end)}`);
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
  it('while the prices come: the pay line at once and the renewal line’s room kept (U3)', () => {
    expect(waitingFoot('ios', false)).toEqual({ lines: ['Paid through the App Store · the same plan works on the web'], links: true, renewalPending: 3 });
    expect(waitingFoot('android', true).renewalPending).toBe(2);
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
