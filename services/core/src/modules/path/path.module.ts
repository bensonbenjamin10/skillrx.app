import { Module } from '@nestjs/common';
import { ContentModule } from '../content';
import { CurriculumModule } from '../curriculum';
import { LearningModule } from '../learning';
import { ProfileController } from './http/profile.controller';
import { TodayController } from './http/today.controller';
import { PROFILES, REMINDERS } from './repository/profiles';
import { DrizzleProfiles } from './repository/profiles.repository';
import { DoctorZoneService } from './service/doctor-zone.service';
import { PlanSources } from './service/plan-sources.service';
import { ProfileService } from './service/profile.service';
import { TasterService } from './service/taster.service';
import { TodayService } from './service/today.service';

/**
 * The part of the path context with no dependencies on other contexts: the profile store, the doctor's zone and which
 * topic is the taster. PathModule builds on it; the billing context imports it (the meter needs the zone and the
 * taster) without importing the planner, which reads learning, which asks billing before it records progress.
 */
@Module({
  providers: [TasterService, DoctorZoneService, { provide: PROFILES, useClass: DrizzleProfiles }, { provide: REMINDERS, useExisting: PROFILES }],
  exports: [TasterService, DoctorZoneService, PROFILES, REMINDERS],
})
export class PathCoreModule {}

/**
 * Owns the doctor's goal, the daily reminder, the plan and Today. Reads the catalogue through curriculum's service,
 * the live topic map through content's, and finished topics through learning's.
 */
@Module({
  imports: [PathCoreModule, CurriculumModule, ContentModule, LearningModule],
  controllers: [ProfileController, TodayController],
  providers: [ProfileService, TodayService, PlanSources],
  exports: [PathCoreModule],
})
export class PathModule {}
