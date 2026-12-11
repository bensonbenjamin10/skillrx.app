import { Inject, Injectable } from '@nestjs/common';
import type { Plan, PlansResponse } from '@skillrx/contracts';
import { BILLING_CONFIG, type BillingConfig } from './config';

/** Whole rupees per month and per day, rounded, for "₹333 a month, billed yearly" and "about ₹11 a day". */
export function spread(priceInr: number, period: Plan['period']): { perMonthInr: number; perDayInr: number } {
  const months = period === 'year' ? 12 : 1;
  const days = period === 'year' ? 365 : 30;
  return { perMonthInr: Math.max(1, Math.round(priceInr / months)), perDayInr: Math.max(1, Math.round(priceInr / days)) };
}

/** The plans as configured (domain/config.ts). Buying one is R1-09; until then `checkoutAvailable` is false. */
@Injectable()
export class PlansService {
  constructor(@Inject(BILLING_CONFIG) private readonly config: BillingConfig) {}

  plans(): PlansResponse {
    return {
      plans: this.config.plans.map((p) => ({ ...p, ...spread(p.priceInr, p.period) })),
      benefits: this.config.benefits,
      checkoutAvailable: this.config.checkoutAvailable,
      freeMinutesPerDay: this.config.meter.freeMinutesPerDay,
    };
  }
}
