import { Inject, Injectable } from '@nestjs/common';
import type { PathPlanResponse } from '@skillrx/contracts';
import { ShelfService } from '../../learning';
import { pathPlanFrom } from '../domain/path-plan';
import { weekSetOf } from '../domain/weeks-view';
import { LaidPlanService } from './laid-plan.service';
import { laidWeeksOf } from './laid-weeks';

/**
 * The whole plan by week (R1-37), which the Path tab showed until ADR-0036: Plan with Rx counts its weeks
 * by it, and installed apps still have that tab. From the same laid plan as Today and the Library, with their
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
    const { kept, free } = laid.weeks;
    const { settings, yours, ahead } = laidWeeksOf(laid, mine.goal, mine.when);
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
        setAhead: ahead,
        setIn: weekSetOf(settings, kept, { today: mine.when.today, dailyMinutes: mine.goal.dailyMinutes, free }),
      }),
    };
  }
}
