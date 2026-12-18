import type { PlanPeriod } from '@skillrx/contracts';

/**
 * What a store purchase came to on the device. `purchased`: the store took the payment; the plan opens only when the
 * server says so (RevenueCat's webhook, ADR-0005 §2), never on this word. `pending`: the store holds the payment (Ask to
 * Buy, a slow card); `cancelled`: the doctor closed the store sheet (not an error); `otherAccount`: this store account's
 * subscription belongs to another SkillRx doctor.
 */
export type StoreOutcome = 'purchased' | 'pending' | 'cancelled' | 'failed' | 'otherAccount';

/**
 * What Restore purchases found in the store (R1-160, boards "Store purchase"). `found`: the store account holds an
 * active SkillRx subscription; as after a purchase, the plan opens only when the server says so. `nothing`: no
 * subscription on this Apple ID / Google account. `failed`: the store could not be asked.
 */
export type RestoreOutcome = 'found' | 'nothing' | 'failed' | 'otherAccount';

/**
 * One plan's price as the store sells it to this doctor (rule 1): the store's own figures, in the store's currency and
 * format. `perMonth` is the store's per-month figure, when it gives one.
 */
export interface StorePrice {
  priceString: string;
  amount: number;
  currency: string;
  perMonthString: string | null;
}

/**
 * The store's offering. `prices`: at least one plan has a store product; `noProduct`: no offering or products (or no
 * keys): the plans fall back to "Checkout opens soon" with the server's prices (rule 8); `unreachable`: the store did
 * not answer.
 */
export type StorePrices = { kind: 'prices'; prices: Partial<Record<PlanPeriod, StorePrice>> } | { kind: 'noProduct' } | { kind: 'unreachable' };

/**
 * The app's port onto App Store / Google Play billing (ADR-0007). The native adapter (`store.native.ts`) is RevenueCat;
 * the web has none (`store.ts`): the web pays through the checkout gateway instead.
 */
export interface StorePurchases {
  /** True only on a native build with the store keys set. False: the plans say "Checkout opens soon". */
  readonly supported: boolean;
  /**
   * Tells the store who is signed in, on every signed-in start and sign-in (null on sign-out), so purchases finished
   * outside the app (Ask to Buy, a slow Play payment, an interrupted sheet) reach RevenueCat as this doctor on the next
   * launch. Never throws.
   */
  identify(doctorId: string | null): Promise<void>;
  /** The store's prices for the plans, as this doctor. Never throws. */
  prices(doctorId: string): Promise<StorePrices>;
  /** Buys the store's plan for this period, as this doctor (RevenueCat app user id = doctor id). Never throws. */
  purchase(period: PlanPeriod, doctorId: string): Promise<StoreOutcome>;
  /**
   * Asks the store for this store account's subscriptions and hands them to this doctor (RevenueCat restore; with the
   * project's "Transfer to new App User ID" a plan held by another SkillRx number moves, ADR-0007). Never throws.
   */
  restore(doctorId: string): Promise<RestoreOutcome>;
}
