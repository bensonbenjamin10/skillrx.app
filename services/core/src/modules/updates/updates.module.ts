import { Module } from '@nestjs/common';
import { AiModule } from '../ai';
import { ContentModule } from '../content';
import { CurriculumModule } from '../curriculum';
import { AdminUpdatesController } from './http/admin-updates.controller';
import { UpdatesController } from './http/updates.controller';
import { ARTICLES } from './repository/articles';
import { DrizzleArticles } from './repository/articles.repository';
import { UPDATE_DOCTORS } from './repository/doctors';
import { DrizzleUpdateDoctors } from './repository/doctors.repository';
import { UpdatesEraser } from './repository/eraser.repository';
import { FINDS } from './repository/finds';
import { DrizzleFinds } from './repository/finds.repository';
import { SHIPPED } from './repository/shipped';
import { FileShippedUpdates } from './repository/shipped.files';
import { UpdatesAskingService } from './service/asking.service';
import { UpdatesCheckingService } from './service/checking.service';
import { UpdatesEngineScheduler } from './service/engine.scheduler';
import { UpdatesEngineService } from './service/engine.service';
import { UpdatesReadingService } from './service/reading.service';
import { UpdatesReviewService } from './service/review.service';
import { UpdatesWriterService } from './service/writer.service';

/**
 * Owns daily updates for each specialty (ADR-0038): the engine that finds and drafts them, the check of every claim
 * against its original, the doctor's sign-off, the learner's list and article, saves, and questions about an update.
 * Reads live notes' titles and held pictures through content, the study specialty through platform/study.ts, and asks
 * Rx through ai. Its sources (NEWS_FEEDS, ORIGINALS) come from the composition root.
 */
@Module({
  imports: [AiModule, ContentModule, CurriculumModule],
  controllers: [UpdatesController, AdminUpdatesController],
  providers: [
    UpdatesReadingService,
    UpdatesAskingService,
    UpdatesReviewService,
    UpdatesCheckingService,
    UpdatesWriterService,
    UpdatesEngineService,
    UpdatesEngineScheduler,
    UpdatesEraser,
    { provide: ARTICLES, useClass: DrizzleArticles },
    { provide: UPDATE_DOCTORS, useClass: DrizzleUpdateDoctors },
    { provide: SHIPPED, useFactory: () => new FileShippedUpdates() },
    { provide: FINDS, useClass: DrizzleFinds },
  ],
  exports: [UpdatesEraser],
})
export class UpdatesModule {}
