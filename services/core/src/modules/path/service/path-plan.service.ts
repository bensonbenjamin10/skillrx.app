import { Inject, Injectable } from '@nestjs/common';
import type { PathPlanResponse } from '@skillrx/contracts';
import { ShelfService } from '../../learning';
import { pathPlanFrom } from '../domain/path-plan';
import { setAhead, settingsOf } from '../domain/weeks';
import { weekSetOf, yourWeeksOf } from '../domain/weeks-view';
import { LaidPlanService } from './laid-plan.service';

/**
 * The Path tab (R1-37): the doctor's whole plan by week, from the same laid plan as Today and the Library, with their
 * state in each note (learning's shelf, asked only about this book's notes). A fixed number of queries whatever the
 * length of the plan. Read only.
 */
@Injectable()
export class PathPlanService {
  constructor(
    @Inject(LaidPlanService) private readonly plans: LaidPlanService,
    @Inject(ShelfService) private readonly shelves: ShelfService,
  ) {}

  /** Null plan: onboarding is not finished, or the goal cannot be planned (as Today's and the Library's). */
  async plan(doctorId: string, now = new Date()): Promise<PathPlanResponse> {
    const mine = await this.plans.saved(doctorId, now);
    if (!mine) return { plan: null };
    const laid = await this.plans.lay(doctorId, mine.goal, mine.when);
    const shelf = await this.shelves.shelf(doctorId, { slugs: laid.topics.map((t) => t.slug), finished: laid.finished, segment: mine.goal.segment });
    const { kept, topics, free } = laid.weeks;
    const days = { today: mine.when.today, exam: mine.goal.targetDate, dailyMinutes: mine.goal.dailyMinutes };
    // The same limit the plan was laid at, so the sentence and the pace line say what the weeks below show.
    const settings = settingsOf(kept, days);
    const yours = yourWeeksOf(settings, kept, topics, { ...days, free });
    return {
      plan: pathPlanFrom({
        plan: laid.plan,
        map: laid.map,
        today: mine.when.today,
        start: mine.when.start,
        week: mine.when.week,
        exam: { ...mine.goal.exam, date: mine.goal.targetDate },
        dailyMinutes: mine.goal.dailyMinutes,
        shelf,
        yourWeeks: yours && { ...yours, version: kept.version },
        setAhead: (finishBy) => setAhead(kept, { ...days, limit: free?.limit ?? null }, finishBy),
        setIn: weekSetOf(settings, kept, { ...days, free }),
      }),
    };
  }
}
