import { type DynamicModule, Module } from '@nestjs/common';
import { mcpEndpointProvider } from './adapters/mcp-endpoint.provider';
import { paymentsProvider, storeEntitlementsProvider } from './adapters/payments.provider';
import { verificationProvider } from './adapters/verification.provider';
import { ENV, type Env } from './config/env';
import { BillingModule, ReadingAccessService } from './modules/billing';
import { ContentModule } from './modules/content';
import { CurriculumModule } from './modules/curriculum';
import { IdentityModule } from './modules/identity';
import { LearningModule, ReadingPlaceService } from './modules/learning';
import { MessagingModule } from './modules/messaging';
import { OpsModule } from './modules/ops';
import { DoctorZoneService, PathModule } from './modules/path';
import { DatabaseModule } from './platform/database.module';
import { READING_GATE, READING_PLACES } from './platform/reading';
import { DOCTOR_ZONES } from './platform/zones';

/** The composition root: every context module, and the env every provider reads. */
@Module({})
export class AppModule {
  static forRoot(env: Env): DynamicModule {
    return {
      module: AppModule,
      global: true,
      imports: [DatabaseModule, OpsModule, IdentityModule, CurriculumModule, PathModule, ContentModule, LearningModule, MessagingModule, BillingModule],
      providers: [
        { provide: ENV, useValue: env },
        verificationProvider,
        mcpEndpointProvider,
        // Web checkout and the store's webhook (billing, R1-09): null when not configured.
        paymentsProvider,
        storeEntitlementsProvider,
        // Ports across contexts bind here: learning asks billing's meter before it records progress; the meter asks
        // learning how far a doctor reached (platform/reading.ts owns both, so neither context imports the other).
        { provide: READING_GATE, useExisting: ReadingAccessService },
        { provide: READING_PLACES, useExisting: ReadingPlaceService },
        // Learning's recall cuts reading days in the doctor's zone, which path keeps (platform/zones.ts).
        { provide: DOCTOR_ZONES, useExisting: DoctorZoneService },
      ],
      exports: [ENV, verificationProvider, mcpEndpointProvider, paymentsProvider, storeEntitlementsProvider, READING_GATE, READING_PLACES, DOCTOR_ZONES],
    };
  }
}
