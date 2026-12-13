import { Inject, Injectable } from '@nestjs/common';
import { dateInZone, indiaToday, type BookToc } from '@skillrx/contracts';
import { CatalogueService } from '../../curriculum';
import { ProgressService } from '../../learning';
import { planDates, plannable, type PlanDates, type PlannableGoal } from '../domain/laid';
import { plan, type Finished, type MapTopic, type Plan } from '../domain/planner';
import { current, type ProfileState } from '../domain/profile';
import { planStart } from '../domain/switch';
import { PROFILES, REMINDERS, type Profiles, type ReminderSettings, type Reminders } from '../repository/profiles';
import { PlanSources, topicsOf } from './plan-sources.service';
import { ProfileService } from './profile.service';
import { TasterService } from './taster.service';

/** The doctor's saved goal as it stands today, with their dates. */
export interface SavedGoal {
  goal: PlannableGoal;
  when: PlanDates;
  settings: ReminderSettings;
}

/** A plan laid over a subject's live notes, with what it was laid from. */
export interface LaidPlan {
  /** The subject's live topic map; null when nothing is published for it. */
  map: BookToc | null;
  topics: MapTopic[];
  /** The doctor's finishes as learning keeps them (every subject's). */
  finished: Awaited<ReturnType<ProgressService['finished']>>;
  /** The same finishes on the doctor's dates, as the planner takes them. */
  done: Finished[];
  plan: Plan;
}

/**
 * The plan every screen reads (Today, the Library, the Path; R1-37 extracted it on the third repetition): who has a
 * plan, on which dates, and the planner's schedule over the live notes. Reads the map through content's service and
 * the finishes through learning's.
 */
@Injectable()
export class LaidPlanService {
  constructor(
    @Inject(PROFILES) private readonly profiles: Profiles,
    @Inject(REMINDERS) private readonly reminders: Reminders,
    @Inject(ProfileService) private readonly profileService: ProfileService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(PlanSources) private readonly sources: PlanSources,
    @Inject(ProgressService) private readonly progress: ProgressService,
    @Inject(TasterService) private readonly taster: TasterService,
  ) {}

  /** A goal the planner can lay, or null (see `plannable`). */
  goal(s: ProfileState): PlannableGoal | null {
    return plannable(s, s.examId ? this.catalogue.exam(s.examId) : null);
  }

  /** The doctor's saved goal and dates. Null until onboarding is finished, and while the goal cannot be planned. */
  async saved(doctorId: string, now: Date): Promise<SavedGoal | null> {
    const [stored, settings] = await Promise.all([this.profiles.find(doctorId), this.reminders.settings(doctorId)]);
    const started = stored?.completedAt ? planStart(stored) : null;
    if (!stored || !started) return null;
    const goal = this.goal(current(stored, this.profileService.view, indiaToday(now)));
    return goal ? { goal, when: planDates(started, settings.timezone, now), settings } : null;
  }

  /** The plan for `goal` on `when`, over the goal's own textbook or over `subjectId`'s (the Library, browsing another). */
  async lay(doctorId: string, goal: PlannableGoal, when: PlanDates, subjectId: string | null = goal.specialtyId): Promise<LaidPlan> {
    const [map, finished] = await Promise.all([this.sources.map(subjectId), this.progress.finished(doctorId)]);
    const topics = topicsOf(map, when.tz);
    const done = finished.map((f) => ({ slug: f.topicSlug, date: dateInZone(f.completedAt, when.tz), readingSeconds: f.readingSeconds }));
    const laid = plan({ topics, tasterSlug: this.taster.slug(), segment: goal.segment, dailyMinutes: goal.dailyMinutes, start: when.start, today: when.today, finished: done });
    return { map, topics, finished, done, plan: laid };
  }
}
