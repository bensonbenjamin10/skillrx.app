import { Inject, Injectable } from '@nestjs/common';
import type { DailyMinutes, PlanFinishes } from '@skillrx/contracts';
import { READING_ALLOWANCE, type ReadingAllowance } from '../../../platform/reading';
import { finishBy } from '../domain/path-plan';
import { planFinishesOf } from '../domain/plan-finishes';
import { withDailyWas } from '../domain/weeks';
import { LaidPlanService } from './laid-plan.service';

/**
 * Her dates on the Plans page (R1-301, spine step 13): the doctor's saved plan laid again at the free minutes and at
 * each longer daily time, over one read of the notes and finishes. Reads only.
 */
@Injectable()
export class PlanFinishesService {
  constructor(
    @Inject(LaidPlanService) private readonly plans: LaidPlanService,
    @Inject(READING_ALLOWANCE) private readonly reading: ReadingAllowance,
  ) {}

  async finishes(doctorId: string, now = new Date()): Promise<PlanFinishes | null> {
    const [mine, allowance] = await Promise.all([this.plans.saved(doctorId, now), this.reading.allowance(doctorId, now)]);
    if (!mine || allowance.entitled) return null;
    const { goal, when } = mine;
    const laid = await this.plans.lay(doctorId, goal, when);
    const free = allowance.freeMinutesPerDay;
    // The days gone by stay at the time they were read at; from today the days hold `minutes`. A day set longer than
    // free reading is cut to it on the free road only: a plan has no limit.
    const finishAt = (minutes: number): string | null => {
      const kept = minutes === goal.dailyMinutes ? laid.weeks.kept : withDailyWas(laid.weeks.kept, when.today, goal.dailyMinutes);
      return finishBy(this.plans.over(laid, { ...goal, dailyMinutes: minutes as DailyMinutes }, when, kept, minutes <= free ? free : null), when.start);
    };
    return planFinishesOf({ today: when.today, exam: { name: goal.exam.name, date: goal.targetDate }, dailyMinutes: goal.dailyMinutes, freeMinutes: free, finishAt });
  }
}
