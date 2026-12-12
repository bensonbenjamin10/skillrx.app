import { Module } from '@nestjs/common';
import { ContentModule } from '../content';
import { CurriculumModule } from '../curriculum';
import { LearningModule } from '../learning';
import { LibraryController } from './http/library.controller';
import { ProfileController } from './http/profile.controller';
import { SwitchController } from './http/switch.controller';
import { TodayController } from './http/today.controller';
import { GOAL_HISTORY, PROFILES, REMINDER_AUDIENCE, REMINDERS } from './repository/profiles';
import { DrizzleProfiles } from './repository/profiles.repository';
import { DoctorZoneService } from './service/doctor-zone.service';
import { LibraryService } from './service/library.service';
import { PlanSources } from './service/plan-sources.service';
import { ReminderAudienceService } from './service/reminder-audience.service';
import { ProfileService } from './service/profile.service';
import { SwitchService } from './service/switch.service';
import { TasterService } from './service/taster.service';
import { TodayService } from './service/today.service';

/**
 * The part of the path context with no dependencies on other contexts: the profile store, the doctor's zone and which
 * topic is the taster. PathModule builds on it; the billing context imports it (the meter needs the zone and the
 * taster) without importing the planner, which reads learning, which asks billing before it records progress.
 */
@Module({
  providers: [TasterService, DoctorZoneService, { provide: PROFILES, useClass: DrizzleProfiles }, { provide: REMINDERS, useExisting: PROFILES }, { provide: GOAL_HISTORY, useExisting: PROFILES }, { provide: REMINDER_AUDIENCE, useExisting: PROFILES }, ReminderAudienceService],
  exports: [TasterService, DoctorZoneService, PROFILES, REMINDERS, GOAL_HISTORY, ReminderAudienceService],
})
export class PathCoreModule {}

/**
 * Owns the doctor's goal, the daily reminder, the plan and Today. Reads the catalogue through curriculum's service,
 * the live topic map through content's, and finished topics through learning's.
 */
@Module({
  imports: [PathCoreModule, CurriculumModule, ContentModule, LearningModule],
  controllers: [ProfileController, TodayController, SwitchController, LibraryController],
  providers: [ProfileService, TodayService, PlanSources, SwitchService, LibraryService],
  // Engagement's reminder reads Today and the reminder audience (R1-13).
  exports: [PathCoreModule, TodayService],
})
export class PathModule {}
