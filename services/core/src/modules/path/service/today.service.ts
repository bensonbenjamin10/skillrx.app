import { Inject, Injectable } from '@nestjs/common';
import { addDays, type BookMap, type Reminder, type Today, type TodayListening, type TodayResponse, tocOfBook } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { ListeningTodayService, ProgressService, RecallService } from '../../learning';
import { planDates, type PlanDates, type PlannableGoal } from '../domain/laid';
import type { ProfileState } from '../domain/profile';
import { thisWeekOf } from '../domain/this-week';
import { todayFrom } from '../domain/today';
import { joinBooks } from '../domain/plan-map';
import { type NudgeWin, winOf } from '../domain/wins';
import type { ReminderSettings } from '../repository/profiles';
import { firstToday, offDates } from '../domain/weeks';
import { LaidPlanService, type GoalPreview } from './laid-plan.service';
import { laidWeeksOf } from './laid-weeks';
import { PlanSources } from './plan-sources.service';
import { TasterService } from './taster.service';
import { TodayPageService } from './today-page.service';

/** Look this far back for the streak: the week card shows a run, and a longer one reads the same. */
const STREAK_DAYS = 120;

/**
 * Today (spine step 10): the planner's session for the doctor's date, from their goal (profile), the live topic map
 * of their textbook (content) and the topics they finished (learning). Every number is decided here.
 */
@Injectable()
export class TodayService {
  constructor(
    @Inject(LaidPlanService) private readonly plans: LaidPlanService,
    @Inject(ProgressService) private readonly progress: ProgressService,
    @Inject(TasterService) private readonly taster: TasterService,
    @Inject(RecallService) private readonly recall: RecallService,
    @Inject(ListeningTodayService) private readonly listening: ListeningTodayService,
    @Inject(PlanSources) private readonly sources: PlanSources,
    @Inject(TodayPageService) private readonly pages: TodayPageService,
    @Inject(ENV) private readonly env: Env,
  ) {}

  /** Null until onboarding is finished, and while the saved goal cannot be planned. */
  async today(doctorId: string, now = new Date()): Promise<TodayResponse> {
    const mine = await this.plans.saved(doctorId, now);
    return { today: mine ? await this.todayOf(doctorId, mine.goal, mine.when, mine.settings.reminder, now) : null };
  }

  /**
   * Today and the win of the reading day before `day` (her nudge's day), for the doctor's nudge at her reminder time
   * (R1-213): one read of her subject's whole books, and one plan laid over it for both. Null Today (and no win) as `today`.
   */
  async forNudge(doctorId: string, day: string, now = new Date()): Promise<{ today: Today | null; win: NudgeWin | null }> {
    const mine = await this.plans.saved(doctorId, now);
    if (!mine) return { today: null, win: null };
    const books = await this.sources.books(mine.goal.specialtyId);
    return this.compose(doctorId, mine.goal, mine.when, mine.settings.reminder, now, null, { books, day: addDays(day, -1) });
  }

  /**
   * Today for a goal `s` (as it stands today) planned from `planStartedAt`: a switch the doctor is previewing (R1-10,
   * planned from now, or the saved plan re-laid at a new daily time; `preview` says which, for the doctor's set days
   * and what they asked to read first). Null when the goal is not complete.
   */
  async todayFor(doctorId: string, s: ProfileState, planStartedAt: Date, { reminder, timezone }: ReminderSettings, now: Date, preview: GoalPreview): Promise<Today | null> {
    const goal = this.plans.goal(s);
    return goal ? this.todayOf(doctorId, goal, planDates(planStartedAt, timezone, now), reminder, now, preview) : null;
  }

  private async todayOf(doctorId: string, goal: PlannableGoal, when: PlanDates, reminder: Reminder | null, now: Date, preview: GoalPreview | null = null): Promise<Today> {
    return (await this.compose(doctorId, goal, when, reminder, now, preview, null)).today;
  }

  /** Today, and with `win` the win of its day, read from `win.books` (the plan is laid over those same books). */
  private async compose(doctorId: string, goal: PlannableGoal, when: PlanDates, reminder: Reminder | null, now: Date, preview: GoalPreview | null, win: { books: BookMap[]; day: string } | null): Promise<{ today: Today; win: NudgeWin | null }> {
    const [laid, active, recall] = await Promise.all([
      this.plans.lay(doctorId, goal, when, goal.specialtyId, preview, win ? { map: joinBooks(win.books.map(tocOfBook)) } : undefined),
      this.progress.activeDates(doctorId, when.tz, addDays(when.today, -STREAK_DAYS), when.today),
      // Recall leads Today's session while RECALL_IN_TODAY is on (the default; false takes it off Today). Read only:
      // Today never opens the day's recall session.
      this.env.RECALL_IN_TODAY ? this.recall.forToday(doctorId, now) : Promise.resolve(null),
    ]);
    const off = offDates(laid.weeks.kept);
    const today = todayFrom({
      plan: laid.plan,
      tasterSlug: this.taster.slug(),
      today: when.today,
      start: when.start,
      exam: { ...goal.exam, date: goal.targetDate },
      dailyMinutes: goal.dailyMinutes,
      activeDates: new Set(active),
      reminder,
      firstDay: laid.finished.length === 0,
      recall,
      offDates: off,
      chosen: firstToday(laid.weeks.kept, laid.weeks.topics, when.today),
    });
    const weeks = laidWeeksOf(laid, goal, when);
    const thisWeek = thisWeekOf({
      plan: laid.plan,
      today: when.today,
      start: when.start,
      exam: { name: goal.exam.name, date: goal.targetDate },
      dailyMinutes: goal.dailyMinutes,
      session: today.session?.topic.slug ?? null,
      weeksLine: weeks.yours?.line ?? null,
      weeksVersion: weeks.version,
      setAhead: weeks.ahead,
    });
    // "Resume listening from <section>" (R1-25 P7, v2 L7): today's topic's place first, so it is asked once the plan
    // has picked the topic. Left out of a goal-switch preview, which does not show it (PR 199 review L2).
    const offered = today.session?.topic.slug ?? today.next?.slug ?? null;
    const won = win ? winOf({ books: win.books, finished: laid.finished, tz: when.tz, day: win.day, active: new Set(active), off }) : null;
    // Neither is shown in a goal-switch preview, nor read for a nudge.
    const [listening, page] = preview
      ? [null, null]
      : await Promise.all([
          this.listeningLine(doctorId, offered, now, laid.finished),
          win ? null : this.pages.page(doctorId, today.session?.topic ?? null, { segment: goal.segment, finished: laid.finished }),
        ]);
    return { today: { ...today, thisWeek, listening, page }, win: won };
  }

  /** The line only offers to resume: any failure in it is null, never a failed Today (PR 199 review M2). */
  private async listeningLine(doctorId: string, offered: string | null, now: Date, finished: ReadonlyArray<{ topicSlug: string; completedAt: Date }>): Promise<TodayListening | null> {
    try {
      return await this.listening.forToday(doctorId, offered, now, finished);
    } catch (e) {
      log.warn('PATH_TODAY_LISTEN_FAILED', 'Today’s listening line could not be read; Today is sent without it', { error: e instanceof Error ? e.name : 'unknown' });
      return null;
    }
  }
}
