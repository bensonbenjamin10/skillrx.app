import { type DynamicModule, Module } from '@nestjs/common';
import { aiProvider } from './adapters/ai.provider';
import { mcpEndpointProvider } from './adapters/mcp-endpoint.provider';
import { imageToolsProvider, objectStoreProvider, remoteFilesProvider, videoHostsProvider } from './adapters/media.provider';
import { pushProvider, whatsappProvider } from './adapters/messaging.provider';
import { paymentsProvider, storeEntitlementsProvider } from './adapters/payments.provider';
import { verificationProvider } from './adapters/verification.provider';
import { ENV, type Env } from './config/env';
import { AiModule } from './modules/ai';
import { BillingModule, ReadingAccessService } from './modules/billing';
import { ContentModule } from './modules/content';
import { EngagementModule } from './modules/engagement';
import { CurriculumModule } from './modules/curriculum';
import { IdentityModule } from './modules/identity';
import { LearningModule, ReadingPlaceService } from './modules/learning';
import { MessagingModule, PushDevicesService } from './modules/messaging';
import { OpsModule } from './modules/ops';
import { DoctorStudyService, DoctorZoneService, PathModule } from './modules/path';
import { DatabaseModule } from './platform/database.module';
import { DEVICE_SIGN_OUT } from './platform/devices';
import { READING_GATE, READING_PLACES } from './platform/reading';
import { DOCTOR_STUDY } from './platform/study';
import { DOCTOR_ZONES } from './platform/zones';

/** The composition root: every context module, and the env every provider reads. */
@Module({})
export class AppModule {
  static forRoot(env: Env): DynamicModule {
    return {
      module: AppModule,
      global: true,
      imports: [DatabaseModule, OpsModule, IdentityModule, CurriculumModule, PathModule, ContentModule, LearningModule, MessagingModule, BillingModule, EngagementModule, AiModule],
      providers: [
        { provide: ENV, useValue: env },
        verificationProvider,
        mcpEndpointProvider,
        // Web checkout and the store's webhook (billing, R1-09): null when not configured.
        paymentsProvider,
        storeEntitlementsProvider,
        // Reminder delivery (messaging, R1-13): Expo push always; Twilio WhatsApp when configured, else null.
        pushProvider,
        whatsappProvider,
        // Rx's model (ai): Gemini when keyed, else null (AI_NOT_CONFIGURED).
        aiProvider,
        // The media library's bucket, image tools and open-licence fetch (content, ADR-0008 §4).
        objectStoreProvider,
        imageToolsProvider,
        videoHostsProvider,
        remoteFilesProvider,
        // Ports across contexts bind here: learning asks billing's meter before it records progress; the meter asks
        // learning how far a doctor reached (platform/reading.ts owns both, so neither context imports the other).
        { provide: READING_GATE, useExisting: ReadingAccessService },
        { provide: READING_PLACES, useExisting: ReadingPlaceService },
        // Learning's recall cuts reading days in the doctor's zone, which path keeps (platform/zones.ts).
        { provide: DOCTOR_ZONES, useExisting: DoctorZoneService },
        // Learning's search scopes to the doctor's textbook and depth, which path keeps (platform/study.ts).
        { provide: DOCTOR_STUDY, useExisting: DoctorStudyService },
        // Sign-out (identity) forgets the install's push token (messaging) (platform/devices.ts).
        { provide: DEVICE_SIGN_OUT, useExisting: PushDevicesService },
      ],
      exports: [ENV, verificationProvider, mcpEndpointProvider, paymentsProvider, storeEntitlementsProvider, READING_GATE, READING_PLACES, DOCTOR_ZONES, DOCTOR_STUDY, pushProvider, whatsappProvider, aiProvider, objectStoreProvider, imageToolsProvider, remoteFilesProvider, videoHostsProvider, DEVICE_SIGN_OUT],
    };
  }
}
