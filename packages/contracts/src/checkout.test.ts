import { describe, expect, it } from 'vitest';
import { EntitlementResponse } from './index';

const entitlement = { active: false, plan: null, planName: null, periodEnd: null, source: null, willRenew: false };

describe('EntitlementResponse.yourPlan (R1-180)', () => {
  it('a response from a server older than R1-180 parses to no plan instead of failing', () => {
    expect(EntitlementResponse.parse({ entitlement, pending: false }).yourPlan).toBeNull();
  });

  it('null stays null', () => {
    expect(EntitlementResponse.parse({ entitlement, pending: false, yourPlan: null }).yourPlan).toBeNull();
  });
});
