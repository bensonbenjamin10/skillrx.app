import { Inject, Injectable } from '@nestjs/common';
import { addDays, dateInZone, indiaToday, INDIA_TIME_ZONE, type TodayResponse } from '@skillrx/contracts';
import { CatalogueService } from '../../curriculum';
import { ProgressService } from '../../learning';
import { plan } from '../domain/planner';
import { current } from '../domain/profile';
import { todayFrom } from '../domain/today';
import { PROFILES, REMINDERS, type Profiles, type Reminders } from '../repository/profiles';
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
  ) {}

  async today(doctorId: string, now = new Date()): Promise<TodayResponse> {
    const [stored, { reminder, timezone }] = await Promise.all([this.profiles.find(doctorId), this.reminders.settings(doctorId)]);
    if (!stored?.completedAt) return { today: null };
    const s = current(stored, this.profileService.view, indiaToday(now));
    const exam = s.examId ? this.catalogue.exam(s.examId) : null;
    if (!s.segment || !s.dailyMinutes || !s.targetDate || !exam) return { today: null };

    // The doctor's own dates: in their device's time zone (sent when onboarding finished, and with the reminder), else India's.
    const tz = timezone ?? INDIA_TIME_ZONE;
    const today = dateInZone(now, tz);
    const start = dateInZone(stored.completedAt, tz) < today ? dateInZone(stored.completedAt, tz) : today;
    const [topics, finished, active] = await Promise.all([
      this.sources.topics(s.specialtyId),
      this.progress.finished(doctorId),
      this.progress.activeDates(doctorId, tz, addDays(today, -STREAK_DAYS), today),
    ]);
    const p = plan({
      topics,
      tasterSlug: this.taster.slug(),
      segment: s.segment,
      dailyMinutes: s.dailyMinutes,
      start,
      today,
      finished: finished.map((f) => ({ slug: f.topicSlug, date: dateInZone(f.completedAt, tz), readingSeconds: f.readingSeconds })),
    });
    return {
      today: todayFrom({
        plan: p,
        tasterSlug: this.taster.slug(),
        today,
        start,
        exam: { id: exam.id, name: exam.name, date: s.targetDate },
        dailyMinutes: s.dailyMinutes,
        activeDates: new Set(active),
        reminder,
        firstDay: finished.length === 0,
      }),
    };
  }
}
