import { type DynamicModule, Module } from '@nestjs/common';
import { aiProvider } from './adapters/ai.provider';
import { mcpEndpointProvider } from './adapters/mcp-endpoint.provider';
import { bucketSetupProvider, imageToolsProvider, objectStoreProvider, remoteFilesProvider, videoHostsProvider } from './adapters/media.provider';
import { newsFeedsProvider, originalsProvider } from './adapters/news.provider';
import { voicesProvider } from './adapters/voice.provider';
import { pushProvider, whatsappProvider } from './adapters/messaging.provider';
import { phoneSealerProvider } from './adapters/phone-sealer.provider';
import { paymentsProvider, storeEntitlementsProvider } from './adapters/payments.provider';
import { verificationProvider } from './adapters/verification.provider';
import { ENV, type Env } from './config/env';
import { AiModule } from './modules/ai';
import { AccountPlanService, BillingEraser, BillingModule, ReadingAccessService } from './modules/billing';
import { ContentModule } from './modules/content';
import { EngagementEraser, EngagementModule, WaitlistService, WhatsAppRepliesService } from './modules/engagement';
import { CurriculumModule } from './modules/curriculum';
import { IdentityModule } from './modules/identity';
import { LearningEraser, LearningModule, ProgressService, ReadingPlaceService } from './modules/learning';
import { MessagingEraser, MessagingModule, PushDevicesService } from './modules/messaging';
import { OpsEraser, OpsModule } from './modules/ops';
import { DoctorStudyService, DoctorZoneService, PathEraser, PathModule } from './modules/path';
import { UpdatesEraser, UpdatesModule } from './modules/updates';
import { ACCOUNT_PLAN } from './platform/account-plan';
import { DatabaseModule } from './platform/database.module';
import { DEVICE_SIGN_OUT } from './platform/devices';
import { WHATSAPP_REPLIES } from './platform/whatsapp-replies';
import { FIRST_NOTE } from './platform/first-note';
import { DOCTOR_ERASERS, PHONE_ERASERS, type DoctorEraser, type PhoneEraser } from './platform/erasure';
import { READING_ALLOWANCE, READING_GATE, READING_PLACES } from './platform/reading';
import { DOCTOR_STUDY } from './platform/study';
import { DOCTOR_ZONES } from './platform/zones';

/** The contexts' erasers, in the order an erasure runs them. */
const ERASERS = [PathEraser, LearningEraser, BillingEraser, EngagementEraser, MessagingEraser, OpsEraser, UpdatesEraser] as const;

/** The composition root: every context module, and the env every provider reads. */
@Module({})
export class AppModule {
  static forRoot(env: Env): DynamicModule {
    return {
      module: AppModule,
      global: true,
      imports: [DatabaseModule, OpsModule, IdentityModule, CurriculumModule, PathModule, ContentModule, LearningModule, MessagingModule, BillingModule, EngagementModule, AiModule, UpdatesModule],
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
        // The website's waitlist keeps numbers sealed (engagement, ADR-0022): AES-GCM when WAITLIST_KEY is set, else null.
        phoneSealerProvider,
        // Rx's model (ai): Gemini when keyed, else null (AI_NOT_CONFIGURED).
        aiProvider,
        // The media library's bucket, image tools and open-licence fetch (content, ADR-0008 §4).
        objectStoreProvider,
        bucketSetupProvider,
        imageToolsProvider,
        videoHostsProvider,
        voicesProvider,
        remoteFilesProvider,
        // What the updates' engine reads: WHO, ICMR, the FDA, PubMed, and their originals (updates, ADR-0038).
        newsFeedsProvider,
        originalsProvider,
        // Ports across contexts bind here: learning asks billing's meter before it records progress; the meter asks
        // learning how far a doctor reached (platform/reading.ts owns both, so neither context imports the other).
        { provide: READING_GATE, useExisting: ReadingAccessService },
        { provide: READING_PLACES, useExisting: ReadingPlaceService },
        // Path's "Your weeks" asks billing what a doctor may read in a day (the same file owns the port).
        { provide: READING_ALLOWANCE, useExisting: ReadingAccessService },
        // Learning's recall cuts reading days in the doctor's zone, which path keeps (platform/zones.ts).
        { provide: DOCTOR_ZONES, useExisting: DoctorZoneService },
        // Learning's search scopes to the doctor's textbook and depth, which path keeps (platform/study.ts).
        { provide: DOCTOR_STUDY, useExisting: DoctorStudyService },
        // Sign-out (identity) forgets the install's push token (messaging) (platform/devices.ts).
        { provide: DEVICE_SIGN_OUT, useExisting: PushDevicesService },
        // A STOP or START reply on WhatsApp (messaging's webhook) changes her reminder settings (engagement) (platform/whatsapp-replies.ts).
        { provide: WHATSAPP_REPLIES, useExisting: WhatsAppRepliesService },
        // Account deletion (platform/erasure.ts): one eraser per context that keeps rows by doctor id. Identity and
        // content are not here: identity erases its own rows when the erasure begins, and content keeps an admin's acts.
        { provide: DOCTOR_ERASERS, useFactory: (...erasers: DoctorEraser[]) => erasers, inject: [...ERASERS] },
        // ...and one per context that keeps rows by phone number: the website's waitlist (ADR-0022).
        { provide: PHONE_ERASERS, useFactory: (...erasers: PhoneEraser[]) => erasers, inject: [WaitlistService] },
        // The delete screen (identity) shows the doctor's plan, which billing keeps (platform/account-plan.ts).
        { provide: ACCOUNT_PLAN, useExisting: AccountPlanService },
        // Me (identity) says whether the doctor has finished a note yet, which learning keeps (platform/first-note.ts).
        { provide: FIRST_NOTE, useExisting: ProgressService },
      ],
      exports: [ENV, verificationProvider, mcpEndpointProvider, paymentsProvider, storeEntitlementsProvider, READING_GATE, READING_PLACES, READING_ALLOWANCE, DOCTOR_ZONES, DOCTOR_STUDY, pushProvider, whatsappProvider, phoneSealerProvider, aiProvider, objectStoreProvider, bucketSetupProvider, imageToolsProvider, remoteFilesProvider, videoHostsProvider, voicesProvider, newsFeedsProvider, originalsProvider, DEVICE_SIGN_OUT, WHATSAPP_REPLIES, DOCTOR_ERASERS, PHONE_ERASERS, ACCOUNT_PLAN, FIRST_NOTE],
    };
  }
}
