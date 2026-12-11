import type { GoalSnapshot } from '@skillrx/contracts';
import type { ProfileState } from './profile';

/**
 * Switching stage or goal (spine step 14, R1-10), pure. A finished doctor's save that changes what the plan is built
 * from (stage, year, specialty, exam, date or daily time) is a switch: the plan re-starts from now and the change is
 * kept in the history. Finished topics, cards, answers and the meter are learning's and billing's, and a switch never
 * touches them; the planner keeps topics finished before the new start finished, outside the new schedule.
 */

export const NOT_FINISHED = 'Finish setting up your path first.';

/** A switch as the history keeps it. */
export interface GoalChangeRecord {
  from: GoalSnapshot;
  to: GoalSnapshot;
  /** Topics finished on the earlier plan (from its start to the switch). */
  topicsFinished: number;
}

export const goalOf = (s: ProfileState): GoalSnapshot => ({
  segment: s.segment,
  residencyYear: s.residencyYear,
  specialtyId: s.specialtyId,
  examId: s.examId,
  targetDate: s.targetDate,
  dailyMinutes: s.dailyMinutes,
});

const KEYS = ['segment', 'residencyYear', 'specialtyId', 'examId', 'targetDate', 'dailyMinutes'] as const;
export const sameGoal = (a: GoalSnapshot, b: GoalSnapshot): boolean => KEYS.every((k) => a[k] === b[k]);

/** When the plan in force started: the last switch, else the end of onboarding. Null before onboarding is finished. */
export const planStart = (s: ProfileState): Date | null => s.planStartedAt ?? s.completedAt;

/**
 * Decides whether a save is a switch. `before` is the stored profile as it stands today (`current`), `after` the
 * result of the save; `finishedSince` counts the doctor's topics finished since a moment. Not a switch: no profile
 * yet, onboarding not finished, or the goal unchanged (a stale calendar date moved on is not the doctor's change).
 */
export function asSwitch(
  before: ProfileState | null,
  after: ProfileState,
  now: Date,
  finishedSince: (from: Date) => number,
): { state: ProfileState; change: GoalChangeRecord | null } {
  const since = before ? planStart(before) : null;
  if (!before?.completedAt || !since) return { state: after, change: null };
  const from = goalOf(before);
  const to = goalOf(after);
  if (sameGoal(from, to)) return { state: after, change: null };
  return { state: { ...after, planStartedAt: now }, change: { from, to, topicsFinished: finishedSince(since) } };
}
