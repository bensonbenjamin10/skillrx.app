import type { AccountPlan, EntitlementResponse, PlansResponse } from '@skillrx/contracts';

export interface YourPlanRead {
  plan: AccountPlan | null;
  /** The free minutes a day, for a doctor with no plan ("Free · 15 minutes a day"); null when not read. */
  minutes: number | null;
}

/**
 * Me's "Your plan" read (R1-180): one read of billing's `GET /v1/billing/entitlement`, whose `yourPlan` is the plan
 * the row shows (the same answer as the delete screen's). Only a doctor with no plan has the plans read too, for the
 * free minutes; that read failing leaves the line without them.
 */
export async function readYourPlan(billing: { entitlement: () => Promise<EntitlementResponse>; plans: () => Promise<PlansResponse> }): Promise<YourPlanRead> {
  const { yourPlan } = await billing.entitlement();
  const plan = yourPlan ?? null;
  if (plan) return { plan, minutes: null };
  const minutes = await billing.plans().then(
    (p) => p.freeMinutesPerDay,
    () => null,
  );
  return { plan: null, minutes };
}
