import { Module } from '@nestjs/common';
import { ContentModule } from '../content';
import { CurriculumModule } from '../curriculum';
import { LearningModule } from '../learning';
import { ProfileController } from './http/profile.controller';
import { TodayController } from './http/today.controller';
import { PROFILES, REMINDERS } from './repository/profiles';
import { DrizzleProfiles } from './repository/profiles.repository';
import { PlanSources } from './service/plan-sources.service';
import { ProfileService } from './service/profile.service';
import { TasterService } from './service/taster.service';
import { TodayService } from './service/today.service';

/**
 * Owns the doctor's goal, the daily reminder, the plan and Today. Reads the catalogue through curriculum's service,
 * the live topic map through content's, and finished topics through learning's.
 */
@Module({
  imports: [CurriculumModule, ContentModule, LearningModule],
  controllers: [ProfileController, TodayController],
  providers: [
    ProfileService,
    TodayService,
    PlanSources,
    TasterService,
    { provide: PROFILES, useClass: DrizzleProfiles },
    { provide: REMINDERS, useExisting: PROFILES },
  ],
  exports: [TasterService],
})
export class PathModule {}
