import { Module } from '@nestjs/common';
import { ENV, type Env } from '../../config/env';
import { ContentModule } from '../content';
import { PathCoreModule } from '../path';
import { BILLING_CONFIG, billingConfig } from './service/config';
import { BillingWebhooksController, CheckoutController } from './http/checkout.controller';
import { MeterController } from './http/meter.controller';
import { PublicPlansController } from './http/public-plans.controller';
import { ENTITLEMENTS } from './repository/entitlements';
import { DrizzleEntitlements } from './repository/entitlements.repository';
import { METER_STORE } from './repository/meter';
import { DrizzleMeterStore } from './repository/meter.repository';
import { AccountPlanService } from './service/account-plan.service';
import { CheckoutService } from './service/checkout.service';
import { ListenedService } from './service/listened.service';
import { MeterService } from './service/meter.service';
import { PlansService } from './service/plans.service';
import { ReadingAccessService } from './service/reading-access.service';
import { WebhooksService } from './service/webhooks.service';
import { BillingEraser } from './repository/eraser.repository';

/**
 * Owns plans, the reading meter and its credit ledger, and entitlements. Reads the doctor's zone and the taster through
 * path's core module and the live note's blocks through content's service. Learning asks ReadingAccessService before
 * it records progress. Web checkout and the store's webhook write entitlements through the PAYMENTS and
 * STORE_ENTITLEMENTS ports, bound at the composition root (adapters/payments.provider.ts); null when not configured.
 */
@Module({
  imports: [PathCoreModule, ContentModule],
  controllers: [MeterController, PublicPlansController, CheckoutController, BillingWebhooksController],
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
    BillingEraser,
    AccountPlanService,
  ],
  exports: [ReadingAccessService, BillingEraser, AccountPlanService],
})
export class BillingModule {}
