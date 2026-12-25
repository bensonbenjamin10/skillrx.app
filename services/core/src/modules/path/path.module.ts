import { Module } from '@nestjs/common';
import { AiModule } from '../ai';
import { ContentModule } from '../content';
import { CurriculumModule } from '../curriculum';
import { LearningModule } from '../learning';
import { LibraryBookController } from './http/library-book.controller';
import { LibraryController } from './http/library.controller';
import { PathPlanController } from './http/path-plan.controller';
import { ProfileController } from './http/profile.controller';
import { PublicNotesController } from './http/public-notes.controller';
import { PublicPreviewController } from './http/public-preview.controller';
import { SwitchController } from './http/switch.controller';
import { TodayController } from './http/today.controller';
import { WeeksController } from './http/weeks.controller';
import { PLAN_SAYS } from './repository/plan-says';
import { DrizzlePlanSays } from './repository/plan-says.repository';
import { PLAN_SETTINGS } from './repository/plan-settings';
import { DrizzlePlanSettings } from './repository/plan-settings.repository';
import { GOAL_HISTORY, PROFILES, REMINDER_AUDIENCE, REMINDERS } from './repository/profiles';
import { DrizzleProfiles } from './repository/profiles.repository';
import { DoctorStudyService } from './service/doctor-study.service';
import { DoctorZoneService } from './service/doctor-zone.service';
import { LaidPlanService } from './service/laid-plan.service';
import { LibraryBookService } from './service/library-book.service';
import { LibraryService } from './service/library.service';
import { PathPlanService } from './service/path-plan.service';
import { PlanFinishesService } from './service/plan-finishes.service';
import { PlanSources } from './service/plan-sources.service';
import { ReminderAudienceService } from './service/reminder-audience.service';
import { DaysOffService } from './service/days-off.service';
import { ProfileService } from './service/profile.service';
import { ReminderSettingsService } from './service/reminder-settings.service';
import { PublicNotesService } from './service/public-notes.service';
import { PublicPreviewService } from './service/public-preview.service';
import { SwitchService } from './service/switch.service';
import { TasterService } from './service/taster.service';
import { TodayPageService } from './service/today-page.service';
import { TodayService } from './service/today.service';
import { WeeksPreviewService } from './service/weeks-preview.service';
import { WeeksSayService } from './service/weeks-say.service';
import { WeeksService } from './service/weeks.service';
import { PathEraser } from './repository/eraser.repository';

/**
 * The part of the path context that depends on no other context but the curriculum catalogue: the profile store, the
 * doctor's zone and study (search's scope), and which topic is the taster. PathModule builds on it; the billing context imports it (the meter needs the zone and the
 * taster) without importing the planner, which reads learning, which asks billing before it records progress.
 */
@Module({
  imports: [CurriculumModule],
  providers: [TasterService, DoctorZoneService, DoctorStudyService, { provide: PROFILES, useClass: DrizzleProfiles }, { provide: REMINDERS, useExisting: PROFILES }, { provide: GOAL_HISTORY, useExisting: PROFILES }, { provide: REMINDER_AUDIENCE, useExisting: PROFILES }, ReminderAudienceService, PathEraser],
  exports: [TasterService, DoctorZoneService, DoctorStudyService, PROFILES, REMINDERS, GOAL_HISTORY, ReminderAudienceService, PathEraser],
})
export class PathCoreModule {}

/**
 * Owns the doctor's goal, the daily reminder, the plan and Today. Reads the catalogue through curriculum's service,
 * the live topic map through content's, and finished topics through learning's. Plan with Rx reads what a doctor
 * typed through the ai context's AiService (ADR-0018).
 */
@Module({
  imports: [PathCoreModule, CurriculumModule, ContentModule, LearningModule, AiModule],
  controllers: [ProfileController, TodayController, SwitchController, LibraryController, LibraryBookController, PathPlanController, WeeksController, PublicPreviewController, PublicNotesController],
  providers: [ProfileService, ReminderSettingsService, LaidPlanService, TodayService, TodayPageService, PlanSources, SwitchService, LibraryService, LibraryBookService, PathPlanService, PlanFinishesService, WeeksService, WeeksPreviewService, WeeksSayService, PublicPreviewService, PublicNotesService, DaysOffService, { provide: PLAN_SETTINGS, useClass: DrizzlePlanSettings }, { provide: PLAN_SAYS, useClass: DrizzlePlanSays }],
  // Engagement's reminder reads Today and the reminder audience (R1-13), and the days set off (R1-211).
  exports: [PathCoreModule, TodayService, DaysOffService, ReminderSettingsService],
})
export class PathModule {}
