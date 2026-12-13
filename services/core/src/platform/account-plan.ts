/**
 * Port: the doctor's plan as the "Delete my account" screen shows it (R1-43). Identity owns that screen's read;
 * billing knows the plan. Bound at the composition root (`app.module.ts`) to billing's AccountPlanService, so
 * identity never imports billing (billing already asks identity whether a doctor exists).
 */
export interface AccountPlanView {
  name: string;
  /** `web`: paid on the website. `store`: billed by a store. `grant`: given by support. */
  source: 'web' | 'store' | 'grant';
  /** Which store bills it; null when not a store plan, or bought before the store was recorded. */
  store: 'app_store' | 'play_store' | null;
  /** True for a store plan that goes on charging until it is cancelled in the store. */
  willRenew: boolean;
  /** The last moment that is paid for. */
  paidUntil: Date;
}
export interface AccountPlans {
  /** The doctor's open plan at `now`, or null. */
  planOf(doctorId: string, now: Date): Promise<AccountPlanView | null>;
}
export const ACCOUNT_PLAN = Symbol('ACCOUNT_PLAN');
