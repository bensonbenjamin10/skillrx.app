import { type DynamicModule, Module } from '@nestjs/common';
import { mcpEndpointProvider } from './adapters/mcp-endpoint.provider';
import { verificationProvider } from './adapters/verification.provider';
import { ENV, type Env } from './config/env';
import { BillingModule, ReadingAccessService } from './modules/billing';
import { ContentModule } from './modules/content';
import { CurriculumModule } from './modules/curriculum';
import { IdentityModule } from './modules/identity';
import { LearningModule, READING_GATE } from './modules/learning';
import { MessagingModule } from './modules/messaging';
import { OpsModule } from './modules/ops';
import { PathModule } from './modules/path';
import { DatabaseModule } from './platform/database.module';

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
        // Learning asks before it records progress; billing's meter answers (ports across contexts bind here).
        { provide: READING_GATE, useExisting: ReadingAccessService },
      ],
      exports: [ENV, verificationProvider, mcpEndpointProvider, READING_GATE],
    };
  }
}
