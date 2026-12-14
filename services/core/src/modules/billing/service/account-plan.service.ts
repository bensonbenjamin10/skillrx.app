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

  planOf(doctorId: string, now: Date): Promise<AccountPlanView | null> {
    return planViewOf(this.store, this.config, doctorId, now);
  }
}

/** One read of "your plan" for both the delete screen and Me's "Your plan" row (R1-180): one rule, one answer. */
export async function planViewOf(store: Pick<Entitlements, 'paidAhead'>, config: BillingConfig, doctorId: string, now: Date): Promise<AccountPlanView | null> {
  const p = accountPlan(await store.paidAhead(doctorId, now), now);
  if (!p) return null;
  return { name: config.plans.find((c) => c.id === p.plan)?.name ?? p.plan, source: p.source, store: p.store, willRenew: p.willRenew, paidUntil: p.paidUntil };
}
