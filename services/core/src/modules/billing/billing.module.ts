import { Module } from '@nestjs/common';
import { ENV, grantsEnabled, type Env } from '../../config/env';
import { log } from '../../platform/log';
import { ContentModule } from '../content';
import { PathCoreModule } from '../path';
import { BILLING_CONFIG, billingConfig } from './service/config';
import { AdminGrantsController } from './http/admin-grants.controller';
import { BillingWebhooksController, CheckoutController } from './http/checkout.controller';
import { MeterController } from './http/meter.controller';
import { PublicPlansController } from './http/public-plans.controller';
import { ENTITLEMENTS } from './repository/entitlements';
import { DrizzleEntitlements } from './repository/entitlements.repository';
import { PLAN_GRANTS } from './repository/grants';
import { DrizzlePlanGrants } from './repository/grants.repository';
import { METER_STORE } from './repository/meter';
import { DrizzleMeterStore } from './repository/meter.repository';
import { AccountPlanService } from './service/account-plan.service';
import { CheckoutService } from './service/checkout.service';
import { AdminGrantsService, GRANTS_ENABLED } from './service/grants.service';
import { ListenedService } from './service/listened.service';
import { MeterService } from './service/meter.service';
import { PlansService } from './service/plans.service';
import { ReadingAccessService } from './service/reading-access.service';
import { WebhooksService } from './service/webhooks.service';
import { BillingEraser } from './repository/eraser.repository';

/** Whether admins may grant plans here; switched on in production, it says so once at boot (PR 217 review, m3). */
function grantsSwitch(env: Env): boolean {
  const on = grantsEnabled(env);
  if (on && env.APP_ENV === 'production')
    log.warn('BILLING_GRANTS_ON_IN_PRODUCTION', 'admins can grant plans without payment on this production server (ADMIN_GRANTS_ENABLED=true)');
  return on;
}

/**
 * Owns plans, the reading meter and its credit ledger, and entitlements. Reads the doctor's zone and the taster through
 * path's core module and the live note's blocks through content's service. Learning asks ReadingAccessService before
 * it records progress. Web checkout and the store's webhook write entitlements through the PAYMENTS and
 * STORE_ENTITLEMENTS ports, bound at the composition root (adapters/payments.provider.ts); null when not configured.
 * An admin's grant (R1-185) writes one through AdminGrantsService, off in production unless ADMIN_GRANTS_ENABLED.
 */
@Module({
  imports: [PathCoreModule, ContentModule],
  controllers: [MeterController, PublicPlansController, CheckoutController, BillingWebhooksController, AdminGrantsController],
  providers: [
    MeterService,
    ListenedService,
    PlansService,
    CheckoutService,
    WebhooksService,
    ReadingAccessService,
    { provide: BILLING_CONFIG, inject: [ENV], useFactory: (env: Env) => billingConfig(env.FREE_READING_MINUTES) },
    { provide: METER_STORE, useClass: DrizzleMeterStore },
    { provide: ENTITLEMENTS, useClass: DrizzleEntitlements },
    { provide: PLAN_GRANTS, useClass: DrizzlePlanGrants },
    { provide: GRANTS_ENABLED, inject: [ENV], useFactory: grantsSwitch },
    AdminGrantsService,
    BillingEraser,
    AccountPlanService,
  ],
  exports: [ReadingAccessService, BillingEraser, AccountPlanService],
})
export class BillingModule {}
