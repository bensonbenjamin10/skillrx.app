import { Inject, Injectable } from '@nestjs/common';
import type { Plan, PlansResponse, PublicPlansResponse } from '@skillrx/contracts';
import { BILLING_CONFIG, type BillingConfig } from './config';
import { PAYMENTS, STORE_ENTITLEMENTS, type PaymentsPort, type StoreEntitlementsPort } from './payments';

/** Whole rupees per month and per day, rounded, for "₹333 a month, billed yearly" and "about ₹11 a day". */
export function spread(priceInr: number, period: Plan['period']): { perMonthInr: number; perDayInr: number } {
  const months = period === 'year' ? 12 : 1;
  const days = period === 'year' ? 365 : 30;
  return { perMonthInr: Math.max(1, Math.round(priceInr / months)), perDayInr: Math.max(1, Math.round(priceInr / days)) };
}

/**
 * The plans as configured (service/config.ts). `checkoutAvailable` is true only when a web gateway is configured;
 * `storeAvailable` only when the store webhook is (else a store purchase could never open a plan, ADR-0007).
 */
@Injectable()
export class PlansService {
  constructor(
    @Inject(BILLING_CONFIG) private readonly config: BillingConfig,
    @Inject(PAYMENTS) private readonly payments: PaymentsPort | null,
    @Inject(STORE_ENTITLEMENTS) private readonly storeEvents: StoreEntitlementsPort | null,
  ) {}

  plans(): PlansResponse {
    return {
      plans: this.config.plans.map(({ storeProductIds: _ids, ...p }) => ({ ...p, ...spread(p.priceInr, p.period) })),
      benefits: this.config.benefits,
      checkoutAvailable: !!this.payments,
      storeAvailable: !!this.storeEvents,
      freeMinutesPerDay: this.config.meter.freeMinutesPerDay,
    };
  }

  /**
   * The same plans for the public website: nothing about the stores (the site never offers a store purchase), and the
   * paid cards' lines as the site's own board words them.
   */
  publicPlans(): PublicPlansResponse {
    const { storeAvailable: _store, ...open } = this.plans();
    return { ...open, benefits: this.config.publicBenefits };
  }
}
