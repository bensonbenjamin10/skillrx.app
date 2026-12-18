import { EntitlementResponse, type AccountPlan, type PlansResponse } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { readYourPlan } from './readYourPlan';

const PLAN: AccountPlan = { name: 'Yearly', source: 'store', store: 'app_store', willRenew: true, paidUntil: '2027-12-11T00:00:00.000Z' } as AccountPlan;
const entitlement = (yourPlan: AccountPlan | null | undefined): EntitlementResponse =>
  // Through the contract, as the api-client reads it: a server older than R1-180 sends no yourPlan, which parses to null.
  EntitlementResponse.parse({ entitlement: { active: !!yourPlan, plan: null, planName: null, periodEnd: null, source: null, willRenew: false }, pending: false, ...(yourPlan === undefined ? {} : { yourPlan }) });

function billing(yourPlan: AccountPlan | null | undefined, plans: () => Promise<PlansResponse> = async () => ({ freeMinutesPerDay: 15 }) as PlansResponse) {
  const calls: string[] = [];
  return {
    calls,
    api: {
      entitlement: async () => (calls.push('entitlement'), entitlement(yourPlan)),
      plans: () => (calls.push('plans'), plans()),
    },
  };
}

describe('Me’s Your plan read (R1-180)', () => {
  it('reads the plan from billing’s entitlement, once, with no plans read', async () => {
    const b = billing(PLAN);
    await expect(readYourPlan(b.api)).resolves.toEqual({ plan: PLAN, minutes: null });
    expect(b.calls).toEqual(['entitlement']);
  });
  it('reads the free minutes only for a doctor with no plan', async () => {
    const b = billing(null);
    await expect(readYourPlan(b.api)).resolves.toEqual({ plan: null, minutes: 15 });
    expect(b.calls).toEqual(['entitlement', 'plans']);
  });
  it('an older server with no yourPlan reads as free; a failed plans read leaves out the minutes', async () => {
    await expect(readYourPlan(billing(undefined, () => Promise.reject(new Error('500'))).api)).resolves.toEqual({ plan: null, minutes: null });
  });
  it('a failed entitlement read fails the row (it says nothing it does not know)', async () => {
    await expect(readYourPlan({ entitlement: () => Promise.reject(new Error('500')), plans: async () => ({ freeMinutesPerDay: 15 }) as PlansResponse })).rejects.toThrow('500');
  });
});
