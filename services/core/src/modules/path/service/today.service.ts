import { Inject, Injectable } from '@nestjs/common';
import { addDays, dateInZone, indiaToday, INDIA_TIME_ZONE, type Today, type TodayResponse } from '@skillrx/contracts';
import { CatalogueService } from '../../curriculum';
import { ENV, type Env } from '../../../config/env';
import { ProgressService, RecallService } from '../../learning';
import { plan } from '../domain/planner';
import { current, type ProfileState } from '../domain/profile';
import { planStart } from '../domain/switch';
import { todayFrom } from '../domain/today';
import { PROFILES, REMINDERS, type Profiles, type ReminderSettings, type Reminders } from '../repository/profiles';
import { PlanSources } from './plan-sources.service';
import { ProfileService } from './profile.service';
import { TasterService } from './taster.service';

/** Look this far back for the streak: the week card shows a run, and a longer one reads the same. */
const STREAK_DAYS = 120;

/**
 * Today (spine step 10): the planner's session for the doctor's date, from their goal (profile), the live topic map
 * of their textbook (content) and the topics they finished (learning). Every number is decided here.
 */
@Injectable()
export class TodayService {
  constructor(
    @Inject(PROFILES) private readonly profiles: Profiles,
    @Inject(REMINDERS) private readonly reminders: Reminders,
    @Inject(ProfileService) private readonly profileService: ProfileService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(PlanSources) private readonly sources: PlanSources,
    @Inject(ProgressService) private readonly progress: ProgressService,
    @Inject(TasterService) private readonly taster: TasterService,
    @Inject(RecallService) private readonly recall: RecallService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  async today(doctorId: string, now = new Date()): Promise<TodayResponse> {
    const [stored, settings] = await Promise.all([this.profiles.find(doctorId), this.reminders.settings(doctorId)]);
    const start = stored?.completedAt ? planStart(stored) : null;
    if (!stored || !start) return { today: null };
    return { today: await this.todayFor(doctorId, current(stored, this.profileService.view, indiaToday(now)), start, settings, now) };
  }

  /**
   * Today for a goal `s` (as it stands today) planned from `planStartedAt`: the saved goal, or a switch the doctor is
   * previewing (R1-10, planned from now). Null when the goal is not complete.
   */
  async todayFor(doctorId: string, s: ProfileState, planStartedAt: Date, { reminder, timezone }: ReminderSettings, now: Date): Promise<Today | null> {
    const exam = s.examId ? this.catalogue.exam(s.examId) : null;
    if (!s.segment || !s.dailyMinutes || !s.targetDate || !exam) return null;

    // The doctor's own dates: in their device's time zone (sent when onboarding finished, and with the reminder), else India's.
    const tz = timezone ?? INDIA_TIME_ZONE;
    const today = dateInZone(now, tz);
    const start = dateInZone(planStartedAt, tz) < today ? dateInZone(planStartedAt, tz) : today;
    const [topics, finished, active, recall] = await Promise.all([
      this.sources.topics(s.specialtyId),
      this.progress.finished(doctorId),
      this.progress.activeDates(doctorId, tz, addDays(today, -STREAK_DAYS), today),
      // Recall leads Today's session while RECALL_IN_TODAY is on (the default; false takes it off Today). Read only:
      // Today never opens the day's recall session.
      this.env.RECALL_IN_TODAY ? this.recall.forToday(doctorId, now) : Promise.resolve(null),
    ]);
    const done = finished.map((f) => ({ slug: f.topicSlug, date: dateInZone(f.completedAt, tz), readingSeconds: f.readingSeconds }));
    const p = plan({
      topics,
      tasterSlug: this.taster.slug(),
      segment: s.segment,
      dailyMinutes: s.dailyMinutes,
      start,
      today,
      finished: done,
    });
    return todayFrom({
      plan: p,
      tasterSlug: this.taster.slug(),
      today,
      start,
      exam: { id: exam.id, name: exam.name, date: s.targetDate },
      dailyMinutes: s.dailyMinutes,
      activeDates: new Set(active),
      reminder,
      firstDay: finished.length === 0,
      finishedOn: new Map(done.map((f) => [f.slug, f.date] as const)),
      recall,
    });
  }
}
