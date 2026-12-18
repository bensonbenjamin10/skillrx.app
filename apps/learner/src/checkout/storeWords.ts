import type { Entitlement, Plan, PlanPeriod } from '@skillrx/contracts';
import { TERMS_VERSION } from '@skillrx/contracts';
import { rupees } from '../meter/model';
import { dateLabel, payLine } from './model';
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

/**
 * "₹3,999.00" → "₹3,999", "₹1,00,000.00" → "₹1,00,000": a store's whole price without its zero fraction (only the
 * last group, never a lakh or thousands group); "$39.99" keeps its cents.
 */
export function trimZeroFraction(s: string): string {
  return s.replace(/(\d)[.,]00(?![\d.,])/, '$1');
}

/** The app's one locale for a figure it works out itself, so a store price never reads differently by device. */
export const FIGURE_LOCALE = 'en-IN';

/**
 * The store's amount a month, in its currency code, formatted in `FIGURE_LOCALE`: whole units from 100 up ("₹333"),
 * the currency's own minor units below ("$3.33"), and never decimals for a currency that has none ("¥82").
 */
export function monthlyFrom(p: Pick<StorePrice, 'amount' | 'currency'>): string | null {
  if (!(p.amount > 0)) return null;
  const month = p.amount / 12;
  try {
    const minor = new Intl.NumberFormat(FIGURE_LOCALE, { style: 'currency', currency: p.currency }).resolvedOptions().maximumFractionDigits ?? 2;
    const digits = month >= 100 ? 0 : minor;
    return new Intl.NumberFormat(FIGURE_LOCALE, { style: 'currency', currency: p.currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format(month);
  } catch {
    return null;
  }
}

/** The server's figures: the web, and the apps when the store has no product (rules 1 and 8). */
export function serverFigures(plan: Pick<Plan, 'priceInr' | 'perMonthInr' | 'period'>): PlanFigures {
  return { price: rupees(plan.priceInr), perMonth: plan.period === 'year' ? rupees(plan.perMonthInr) : null };
}

/**
 * The store's own figures for a plan (rule 1): its price string and, for a yearly plan, the store's own per-month
 * string; only when the store gives none is it worked out from the store's amount and currency (`monthlyFrom`).
 */
export function storeFigures(period: PlanPeriod, p: StorePrice): PlanFigures {
  if (period !== 'year') return { price: trimZeroFraction(p.priceString), perMonth: null };
  return { price: trimZeroFraction(p.priceString), perMonth: p.perMonthString ? trimZeroFraction(p.perMonthString) : monthlyFrom(p) };
}

/**
 * The plans this device can offer (review M4): with the store's prices, only the plans the store sells (a plan with
 * no store product is hidden, never drawn as loading); otherwise all of them.
 */
export function plansOnSale<P extends Pick<Plan, 'period'>>(plans: P[], storePrices: Partial<Record<PlanPeriod, StorePrice>> | null): P[] {
  return storePrices ? plans.filter((p) => !!storePrices[p.period]) : plans;
}

/** The plan chosen first: the chosen one while it is still offered, else the recommended one, else the first. */
export function defaultChoice(plans: Pick<Plan, 'id' | 'recommended'>[], chosen: string | null): string | null {
  if (chosen && plans.some((p) => p.id === chosen)) return chosen;
  return (plans.find((p) => p.recommended) ?? plans[0])?.id ?? null;
}

/**
 * Each plan's figures, by plan id. `null` for a plan: its price is still loading (drawn as bones, rule 2). With store
 * prices, a plan the store does not sell keeps no figures; `plansOnSale` leaves it out of the sheet.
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

/** The store's prices as the plans hold them: `off` before the plans ask, `loading` while they wait (rule 2). */
export type StorePricesLoad = { kind: 'off' } | { kind: 'loading' } | StorePrices;

/** Rule 2's wait ran out: still loading counts as not reached; anything already answered stays. */
export const afterPriceWait = (l: StorePricesLoad): StorePricesLoad => (l.kind === 'loading' ? { kind: 'unreachable' } : l);

/**
 * The store's answer, whenever it comes (review L2): prices replace anything, a late answer after "not reached"
 * included; a failed answer never takes away prices already shown.
 */
export const afterPricesAnswer = (l: StorePricesLoad, r: StorePrices): StorePricesLoad => (l.kind === 'prices' && r.kind !== 'prices' ? l : r);

/**
 * What the plans offer from the store's state (rules 1, 2 and 8; reviews M4 and U5): while the store is asked (or the
 * server's word on a plan she holds, H1), every plan with its price in bones; once the store's prices are there, only
 * the plans it sells, at its prices, however late they came; with no store (the web, no keys, no product), every plan
 * at the server's prices.
 */
export function plansOffer<P extends Plan>(plans: P[], o: { storeOn: boolean; load: StorePricesLoad; heldChecking: boolean }) {
  const waiting = o.storeOn && (o.load.kind === 'loading' || o.load.kind === 'off' || o.heldChecking);
  const unreachable = o.storeOn && o.load.kind === 'unreachable';
  const storePrices = o.storeOn && o.load.kind === 'prices' ? o.load.prices : null;
  const offered = plansOnSale(plans, storePrices);
  const figures = figuresFor(offered, storePrices ? { kind: 'store', prices: storePrices } : waiting ? { kind: 'loading' } : { kind: 'server' });
  return { waiting, unreachable, storePrices, offered, figures };
}

/** The plan's quiet line (boards Main, PlansTablet): "₹333 a month, billed yearly", or "Billed monthly, cancel any time". */
export function planDetail(plan: Pick<Plan, 'period'>, figures: PlanFigures): string {
  if (plan.period !== 'year') return 'Billed monthly, cancel any time';
  return figures.perMonth ? `${figures.perMonth} a month, billed yearly` : 'Billed yearly';
}

/** Rule 3: "Yearly renews every year at ₹3,999 until you cancel. Cancel in your App Store subscriptions …". */
export function renewalLine(planName: string, period: PlanPeriod, price: string, os: StoreOs): string {
  const where = os === 'ios' ? 'your App Store subscriptions' : 'Google Play subscriptions';
  return `${planName} renews every ${period} at ${price} until you cancel. Cancel in ${where} at least a day before it renews.`;
}

/**
 * A plan the doctor already has that the store does not bill (a web plan or a grant; review H1): in the apps the plans
 * show this line instead of the store's buy button, which would start a second, renewing plan on top of it. The
 * board's web-plan line: "Yearly · paid until 11 Dec 2027" (a grant: "open until …").
 */
export function heldPlanLine(e: Pick<Entitlement, 'planName' | 'source' | 'periodEnd'>): string {
  const name = e.planName ?? 'Your plan';
  if (!e.periodEnd) return name;
  return `${name} · ${e.source === 'web' ? 'paid until' : 'open until'} ${dateLabel(e.periodEnd)}`;
}

/**
 * `held`: an open plan no store bills (a web plan or a grant); `store`: an open store plan; `none`: no open plan (or the
 * read failed).
 */
export type HeldPlan = { kind: 'checking' } | { kind: 'none' } | { kind: 'store' } | { kind: 'held'; entitlement: Entitlement };

/** What the server's entitlement says about the plans' store purchase (review H1, design pass F2). Pure, for tests. */
export function heldFrom(e: Entitlement): HeldPlan {
  if (!e.active || e.source === null) return { kind: 'none' };
  return e.source === 'store' ? { kind: 'store' } : { kind: 'held', entitlement: e };
}

/** The doctor has an open plan of any kind: the plans offer no Restore purchases (design pass F2). */
export const planOpen = (h: HeldPlan): boolean => h.kind === 'held' || h.kind === 'store';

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
export interface FootLines {
  lines: string[];
  links: boolean;
  /**
   * The renewal line is still coming with the store's price: its room is kept, as this many lines of bone, so nothing
   * grows when it lands (review U3).
   */
  renewalPending?: number;
}

export function footLines(o: { canBuy: boolean; via: 'web' | 'store'; os: string; renewal: string | null }): FootLines {
  if (!o.canBuy) return { lines: [payLine(false, o.via, o.os)], links: false };
  if (o.via === 'web') return { lines: [payLine(true, 'web', o.os), BOUGHT_IN_APP], links: false };
  return { lines: [payLine(true, 'store', o.os), ...(o.renewal ? [o.renewal] : [])], links: true };
}

/**
 * While the store's prices come (rule 2): the pay line at once (it needs no price), the renewal line's room (three lines
 * on a phone, two in the wider dialog), and the links.
 */
export function waitingFoot(os: string, wide: boolean): FootLines {
  return { lines: [payLine(true, 'store', os)], links: true, renewalPending: wide ? 2 : 3 };
}
