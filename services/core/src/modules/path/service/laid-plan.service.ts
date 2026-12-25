import { Inject, Injectable } from '@nestjs/common';
import { indiaToday } from '@skillrx/contracts';
import { log } from '../../../platform/log';
import { READING_ALLOWANCE, type ReadingAllowance } from '../../../platform/reading';
import { CatalogueService } from '../../curriculum';
import { ProgressService } from '../../learning';
import type { FirstChoice } from '../domain/first';
import { planDates, plannable, type PlanDates, type PlannableGoal } from '../domain/laid';
import type { PlanMap } from '../domain/plan-map';
import { plan, type Finished, type MapTopic, type Plan } from '../domain/planner';
import { current, type ProfileState } from '../domain/profile';
import { planStart } from '../domain/switch';
import { afterSwitch, choicesOf, freeLimit, freeOf, minutesByDate, withDailyWas, withToday, type FreeLimit, type PathTopic, type StoredWeeks, type WeeksContext } from '../domain/weeks';
import { PLAN_SETTINGS, type PlanSettings } from '../repository/plan-settings';
import { PROFILES, REMINDERS, type Profiles, type ReminderSettings, type Reminders } from '../repository/profiles';
import { finishesOf, PlanSources, topicsOf } from './plan-sources.service';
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
  /** The live topic map of the subject's books; null when nothing is published for it. */
  map: PlanMap | null;
  topics: MapTopic[];
  /** The doctor's finishes as learning keeps them (every subject's). */
  finished: Awaited<ReturnType<ProgressService['finished']>>;
  /** The same finishes on the doctor's dates, as the planner takes them. */
  done: Finished[];
  plan: Plan;
  /**
   * The doctor's "Your weeks" settings the plan was laid over, the map's topics as "first" sees them, and the free
   * reading limit the plan was cut at (null: no day was cut by one: none is longer than the daily time, the doctor
   * is entitled, or billing could not answer).
   */
  weeks: { kept: StoredWeeks; topics: PathTopic[]; free: FreeLimit | null };
}

/**
 * A goal that is not the saved one, laid to show what it would do (the switch's preview): nothing is kept, what was
 * first is dropped when the plan would start again, and a new daily time leaves the days gone by at the old one.
 */
export interface GoalPreview {
  restarts: boolean;
  /** The saved daily time, when the previewed one differs. */
  dailyWas: number | null;
}

/** The map's topics with the part of the book each sits in, and whether the doctor has read it. */
export function pathTopicsOf(map: PlanMap | null, read: ReadonlySet<string>): PathTopic[] {
  return (map?.chapters ?? []).flatMap((c) => c.topics.map((t) => ({ slug: t.slug, title: t.title, part: c.part, unread: !read.has(t.slug) })));
}

/**
 * The plan every screen reads (Today, the Library, the Path; R1-37 extracted it on the third repetition): who has a
 * plan, on which dates, and the planner's schedule over the live notes, with the doctor's set days and what they
 * asked to read first (Your weeks, ADR-0018). Reads the map through content's service, the finishes through
 * learning's, and what a doctor on free reading may read in a day through billing's port.
 */
@Injectable()
export class LaidPlanService {
  constructor(
    @Inject(PROFILES) private readonly profiles: Profiles,
    @Inject(REMINDERS) private readonly reminders: Reminders,
    @Inject(PLAN_SETTINGS) private readonly settings: PlanSettings,
    @Inject(ProfileService) private readonly profileService: ProfileService,
    @Inject(CatalogueService) private readonly catalogue: CatalogueService,
    @Inject(PlanSources) private readonly sources: PlanSources,
    @Inject(ProgressService) private readonly progress: ProgressService,
    @Inject(TasterService) private readonly taster: TasterService,
    @Inject(READING_ALLOWANCE) private readonly reading: ReadingAllowance,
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

  /** What a write or a reading of "Your weeks" knows of the doctor's plan, with the free reading time it came from. */
  async context(doctorId: string, goal: PlannableGoal, when: PlanDates): Promise<WeeksContext & { freeMinutesPerDay: number }> {
    const a = await this.reading.allowance(doctorId, when.at);
    return { today: when.today, start: when.start, exam: goal.targetDate, dailyMinutes: goal.dailyMinutes, limit: a.entitled ? null : freeLimit(a.freeMinutesPerDay, goal.dailyMinutes), freeMinutesPerDay: a.freeMinutesPerDay };
  }

  /**
   * The plan for `goal` on `when`, over the goal's own textbooks or over `subjectId`'s (the Library, browsing another:
   * the set days hold there too, what was asked first does not). The settings are read once, so Today, the Path and
   * the Library agree. A set day longer than a doctor on free reading may read is laid at their limit, and when that
   * is today the limit is kept for today (`minutesByDate`). `given`: the subject's map when the caller has read it
   * already (the Library reads the whole books once and lays the plan over the same read).
   */
  async lay(doctorId: string, goal: PlannableGoal, when: PlanDates, subjectId: string | null = goal.specialtyId, preview: GoalPreview | null = null, given?: { map: PlanMap | null }): Promise<LaidPlan> {
    const [map, finished, saved] = await Promise.all([given ? given.map : this.sources.map(subjectId), this.progress.finished(doctorId), this.settings.find(doctorId)]);
    const topics = topicsOf(map, when.tz);
    const done = finishesOf(finished, when.tz);
    let kept = saved;
    if (preview?.dailyWas) kept = withDailyWas(kept, when.today, preview.dailyWas);
    if (preview?.restarts) kept = afterSwitch(kept, when.today, goal.targetDate);
    // Billing is asked only when a day from today on is set longer than the daily time and is not laid yet: nothing
    // else can be cut. If it cannot answer, the plan is laid uncut and today is not kept, so the next reading decides.
    const long = kept.days.some((d) => d.date >= when.today && !d.laid && d.minutes > goal.dailyMinutes);
    const limit = long ? await this.context(doctorId, goal, when).then((c) => ({ is: c.limit, free: freeOf(c) }), () => null) : { is: null, free: null };
    if (!limit) log.error('WEEKS_ALLOWANCE_UNAVAILABLE', 'the reading allowance could not be read; the plan is laid without the free reading limit');
    const { set, pin } = minutesByDate(kept, { today: when.today, exam: goal.targetDate, dailyMinutes: goal.dailyMinutes, limit: limit ? limit.is : null, start: when.start });
    if (pin !== null && limit && !preview) kept = (await this.keepToday(doctorId, when, pin)) ?? kept;
    const own = this.catalogue.learningSpecialtyId(subjectId) === this.catalogue.learningSpecialtyId(goal.specialtyId);
    const pathTopics = pathTopicsOf(map, new Set(finished.map((f) => f.topicSlug)));
    const laid = this.planOf({ topics, done }, goal, when, set, own ? choicesOf(kept.firsts, pathTopics) : []);
    return { map, topics, finished, done, plan: laid, weeks: { kept, topics: pathTopics, free: limit ? limit.free : null } };
  }

  /**
   * The same plan (the goal's own textbook, the same notes and finishes) laid over other settings: the preview of a
   * change to "Your weeks". Nothing is read again and nothing is kept. `limit`: the doctor's free reading limit, null
   * when none holds.
   */
  over(laid: LaidPlan, goal: PlannableGoal, when: PlanDates, kept: StoredWeeks, limit: number | null): Plan {
    const { set } = minutesByDate(kept, { today: when.today, exam: goal.targetDate, dailyMinutes: goal.dailyMinutes, limit, start: when.start });
    return this.planOf(laid, goal, when, set, choicesOf(kept.firsts, laid.weeks.topics));
  }

  private planOf(from: Pick<LaidPlan, 'topics' | 'done'>, goal: PlannableGoal, when: PlanDates, set: ReadonlyMap<string, number>, firsts: FirstChoice[]): Plan {
    return plan({ topics: from.topics, tasterSlug: this.taster.slug(), segment: goal.segment, dailyMinutes: goal.dailyMinutes, start: when.start, today: when.today, finished: from.done, set, firsts });
  }

  /** Keeps today as laid at `minutes` unless it is laid already (decided again under the lock), and returns the settings. */
  private async keepToday(doctorId: string, when: PlanDates, minutes: number): Promise<StoredWeeks | null> {
    const kept = await this.settings.update(
      doctorId,
      (kept) => {
        const today = kept.days.find((d) => d.date === when.today);
        if (!today || today.laid) return { write: null, result: { kept, cutFrom: null } };
        const next = withToday(kept, when.today, Math.min(today.minutes, minutes));
        return { write: next, result: { kept: next, cutFrom: today.minutes > minutes ? today.minutes : null } };
      },
      when.at,
    );
    if (kept?.cutFrom) log.info('WEEKS_DAY_CUT', 'a longer day was laid at the free reading limit', { set: kept.cutFrom, laid: minutes });
    return kept?.kept ?? null;
  }
}
