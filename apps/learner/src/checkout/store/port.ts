import type { PlanPeriod } from '@skillrx/contracts';

/**
 * What a store purchase came to on the device. `purchased`: the store took the payment; the plan opens only when the
 * server says so (RevenueCat's webhook, ADR-0005 §2), never on this word. `pending`: the store holds the payment (Ask to
 * Buy, a slow card); `cancelled`: the doctor closed the store sheet (not an error); `otherAccount`: this store account's
 * subscription belongs to another SkillRx doctor.
 */
export type StoreOutcome = 'purchased' | 'pending' | 'cancelled' | 'failed' | 'otherAccount';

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
  /** Buys the store's plan for this period, as this doctor (RevenueCat app user id = doctor id). Never throws. */
  purchase(period: PlanPeriod, doctorId: string): Promise<StoreOutcome>;
}
