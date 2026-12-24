import type { WeeksSettings, YourWeeks } from '@skillrx/contracts';
import type { PlanDates, PlannableGoal } from '../domain/laid';
import { setAhead, settingsOf } from '../domain/weeks';
import { yourWeeksOf } from '../domain/weeks-view';
import type { LaidPlan } from './laid-plan.service';

/** The doctor's set days as a laid plan holds them, for the screens that say them (Today's week, the Path). */
export interface LaidWeeks {
  settings: WeeksSettings;
  yours: YourWeeks | null;
  version: number;
  /** A day of other minutes than the daily time lies between today and `finishBy`. */
  ahead: (finishBy: string) => boolean;
}

/** Read at the same limit the plan was laid at, so the sentences say what the plan shows. */
export function laidWeeksOf(laid: LaidPlan, goal: PlannableGoal, when: PlanDates): LaidWeeks {
  const { kept, topics, free } = laid.weeks;
  const days = { today: when.today, exam: goal.targetDate, dailyMinutes: goal.dailyMinutes };
  const settings = settingsOf(kept, days);
  return {
    settings,
    yours: yourWeeksOf(settings, kept, topics, { ...days, free }),
    version: kept.version,
    ahead: (finishBy) => setAhead(kept, { ...days, limit: free?.limit ?? null }, finishBy),
  };
}
