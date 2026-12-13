import { Inject, Injectable } from '@nestjs/common';
import type { AccountPlans, AccountPlanView } from '../../../platform/account-plan';
import { accountPlan } from '../domain/account-plan';
import { ENTITLEMENTS, type Entitlements } from '../repository/entitlements';
import { BILLING_CONFIG, type BillingConfig } from './config';

/** The doctor's plan for the "Delete my account" screen (platform/account-plan.ts; bound in app.module.ts). */
@Injectable()
export class AccountPlanService implements AccountPlans {
  constructor(
    @Inject(ENTITLEMENTS) private readonly store: Entitlements,
    @Inject(BILLING_CONFIG) private readonly config: BillingConfig,
  ) {}

  async planOf(doctorId: string, now: Date): Promise<AccountPlanView | null> {
    const p = accountPlan(await this.store.paidAhead(doctorId, now), now);
    if (!p) return null;
    return { name: this.config.plans.find((c) => c.id === p.plan)?.name ?? p.plan, source: p.source, store: p.store, willRenew: p.willRenew, paidUntil: p.paidUntil };
  }
}
