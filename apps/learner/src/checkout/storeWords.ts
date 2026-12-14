import type { Plan, PlanPeriod } from '@skillrx/contracts';
import { TERMS_VERSION } from '@skillrx/contracts';
import { rupees } from '../meter/model';
import { payLine } from './model';
import type { StorePrice, StorePrices } from './store/port';

/**
 * Store purchase on the plans (R1-160; boards "Store purchase", approved D-83): the prices the plans show, the lines
 * under the button, and the store's words. Pure, so every string and figure is tested; the components only draw them.
 */

/** Rule 2: the plans wait at most this long for the store's prices, then say the store was not reached. */
export const PRICE_WAIT_MS = 4_000;

/** The two app stores, by the device's platform. */
export type StoreOs = 'ios' | 'android';
export const storeOsOf = (os: string): StoreOs => (os === 'ios' ? 'ios' : 'android');
export const storeName = (os: StoreOs): string => (os === 'ios' ? 'the App Store' : 'Google Play');

export const TERMS_URL = `https://skillrx.app/terms/${TERMS_VERSION}`;
export const PRIVACY_URL = 'https://skillrx.app/privacy';

/** What one plan shows: its price and, for a yearly plan, what that comes to a month. */
export interface PlanFigures {
  price: string;
  perMonth: string | null;
}

/** "₹3,999.00" → "₹3,999": a store's whole price without its zero fraction; "$39.99" and "3.999,00 €" keep theirs. */
export function trimZeroFraction(s: string): string {
  return s.replace(/(\d)[.,]00(?!\d)/, '$1');
}

/** The store's amount a month, in its currency: whole units from 100 up ("₹333"), cents below ("$3.33"). */
export function monthlyFrom(p: Pick<StorePrice, 'amount' | 'currency'>): string | null {
  if (!(p.amount > 0)) return null;
  const month = p.amount / 12;
  const digits = month >= 100 ? 0 : 2;
  try {
    return new Intl.NumberFormat(undefined, { style: 'currency', currency: p.currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(month);
  } catch {
    return null;
  }
}

/** The server's figures: the web, and the apps when the store has no product (rules 1 and 8). */
export function serverFigures(plan: Pick<Plan, 'priceInr' | 'perMonthInr' | 'period'>): PlanFigures {
  return { price: rupees(plan.priceInr), perMonth: plan.period === 'year' ? rupees(plan.perMonthInr) : null };
}

/** The store's own figures for a plan (rule 1): its price string, and its own per-month figure for a yearly plan. */
export function storeFigures(period: PlanPeriod, p: StorePrice): PlanFigures {
  if (period !== 'year') return { price: trimZeroFraction(p.priceString), perMonth: null };
  return { price: trimZeroFraction(p.priceString), perMonth: monthlyFrom(p) ?? (p.perMonthString ? trimZeroFraction(p.perMonthString) : null) };
}

/**
 * Each plan's figures, by plan id. `null` for a plan: its price is still loading (drawn as bones, rule 2). With store
 * prices, a plan the store does not sell keeps no figures and cannot be bought.
 */
export function figuresFor(plans: Plan[], source: { kind: 'server' } | { kind: 'loading' } | { kind: 'store'; prices: Extract<StorePrices, { kind: 'prices' }>['prices'] }): Record<string, PlanFigures | null> {
  const out: Record<string, PlanFigures | null> = {};
  for (const plan of plans) {
    if (source.kind === 'server') out[plan.id] = serverFigures(plan);
    else if (source.kind === 'loading') out[plan.id] = null;
    else {
      const p = source.prices[plan.period];
      out[plan.id] = p ? storeFigures(plan.period, p) : null;
    }
  }
  return out;
}

/** The plan's quiet line: "₹333 a month, billed yearly" for a yearly plan, the server's note for a monthly one. */
export function planDetail(plan: Pick<Plan, 'period' | 'note'>, figures: PlanFigures): string {
  if (plan.period !== 'year') return plan.note;
  return figures.perMonth ? `${figures.perMonth} a month, billed yearly` : 'Billed yearly';
}

/** Rule 3: "Yearly renews every year at ₹3,999 until you cancel. Cancel in your App Store subscriptions …". */
export function renewalLine(planName: string, period: PlanPeriod, price: string, os: StoreOs): string {
  const where = os === 'ios' ? 'your App Store subscriptions' : 'Google Play subscriptions';
  return `${planName} renews every ${period} at ${price} until you cancel. Cancel in ${where} at least a day before it renews.`;
}

/** Rule 10: the web's second line under the pay line. */
export const BOUGHT_IN_APP = 'Bought in the app? Sign in here with the same number and it opens here too.';

/** The words of the store's states on the plans (rules 2, 4 to 7). */
export function storeWords(os: StoreOs) {
  const store = storeName(os);
  return {
    gettingPrices: `Getting prices from ${store}…`,
    unreachable: { title: `Couldn’t reach ${store}`, body: `Prices come from ${store}. Check your connection, then try again. Your place is saved.` },
    restore: 'Restore purchases',
    checking: `Checking ${store}…`,
    found: { title: 'Found your plan. Opening it…', body: 'Keep reading meanwhile. Everything opens the moment it’s confirmed; no restart.' },
    nothing:
      os === 'ios'
        ? { title: 'No SkillRx plan on this Apple ID', body: 'Bought it with another Apple ID? Sign in to that one in Settings, then restore again.' }
        : { title: 'No SkillRx plan on this Google account', body: 'Bought it with another Google account? Switch to it in Google Play, then restore again.' },
    restoreFailed: { title: `Couldn’t check ${store}`, body: 'Nothing was charged. Check your connection, then try again.' },
  };
}

/** Resolves with the promise's value, or with `late` once `ms` have passed (rule 2's wait for the store). */
export function withTimeout<T>(p: Promise<T>, ms: number, late: T): Promise<T> {
  return new Promise<T>((resolve) => {
    const t = setTimeout(() => resolve(late), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      () => {
        clearTimeout(t);
        resolve(late);
      },
    );
  });
}

/**
 * The lines under the plans' button (rules 3 and 10): in the apps the pay line, the renewal line at the store's price,
 * and the Terms of use · Privacy links; on the web the pay line and "Bought in the app?"; where nothing can be bought,
 * the built line that says so.
 */
export function footLines(o: { canBuy: boolean; via: 'web' | 'store'; os: string; renewal: string | null }): { lines: string[]; links: boolean } {
  if (!o.canBuy) return { lines: [payLine(false, o.via, o.os)], links: false };
  if (o.via === 'web') return { lines: [payLine(true, 'web', o.os), BOUGHT_IN_APP], links: false };
  return { lines: [payLine(true, 'store', o.os), ...(o.renewal ? [o.renewal] : [])], links: true };
}
