import { Module } from '@nestjs/common';
import { ENV, type Env } from '../../config/env';
import { ContentModule } from '../content';
import { PathCoreModule } from '../path';
import { BILLING_CONFIG, billingConfig } from './service/config';
import { MeterController } from './http/meter.controller';
import { ENTITLEMENTS } from './repository/entitlements';
import { DrizzleEntitlements } from './repository/entitlements.repository';
import { METER_STORE } from './repository/meter';
import { DrizzleMeterStore } from './repository/meter.repository';
import { MeterService } from './service/meter.service';
import { PlansService } from './service/plans.service';
import { ReadingAccessService } from './service/reading-access.service';

/**
 * Owns plans, the reading meter and its credit ledger, and entitlements. Reads the doctor's zone and the taster through
 * path's core module and the live note's blocks through content's service. Learning asks ReadingAccessService before
 * it records progress.
 */
@Module({
  imports: [PathCoreModule, ContentModule],
  controllers: [MeterController],
  providers: [
    MeterService,
    PlansService,
    ReadingAccessService,
    { provide: BILLING_CONFIG, inject: [ENV], useFactory: (env: Env) => billingConfig(env.FREE_READING_MINUTES) },
    { provide: METER_STORE, useClass: DrizzleMeterStore },
    { provide: ENTITLEMENTS, useClass: DrizzleEntitlements },
  ],
  exports: [ReadingAccessService],
})
export class BillingModule {}
