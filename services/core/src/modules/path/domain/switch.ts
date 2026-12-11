import type { GoalSnapshot } from '@skillrx/contracts';
import type { ProfileState } from './profile';

/**
 * Switching stage or goal (spine step 14, R1-10), pure. A finished doctor's save that changes what the plan is aimed
 * at (stage, year, specialty, exam or date) is a switch: the plan re-starts from the switch and the change is kept in
 * the history. A change of daily time alone is not a switch: the same plan is re-laid at the new time from its own
 * start, so a doctor who is behind stays behind (flipping 30 → 45 → 30 cannot reset the pace). Finished topics, cards,
 * answers and the meter are learning's and billing's, and a switch never touches them; the planner keeps topics
 * finished before the new start finished, outside the new schedule.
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

/** What the plan is aimed at; the daily time is how fast it is walked, not where it goes. */
const AIM = ['segment', 'residencyYear', 'specialtyId', 'examId', 'targetDate'] as const;
const sameAim = (a: GoalSnapshot, b: GoalSnapshot): boolean => AIM.every((k) => a[k] === b[k]);
export const sameGoal = (a: GoalSnapshot, b: GoalSnapshot): boolean => sameAim(a, b) && a.dailyMinutes === b.dailyMinutes;

/** When the plan in force started: the last switch, else the end of onboarding. Null before onboarding is finished. */
export const planStart = (s: ProfileState): Date | null => s.planStartedAt ?? s.completedAt;

/** A save that is a switch: the goal before and after, and the start of the plan being left (to count its finishes). */
export interface Switch {
  from: GoalSnapshot;
  to: GoalSnapshot;
  since: Date;
}

/**
 * Whether a save is a switch. `before` is the stored profile as it stands today (`current`), `after` the result of the
 * save. Not a switch: no profile yet, onboarding not finished, the goal unchanged (a stale calendar date moved on is
 * not the doctor's change), or only the daily time changed (the plan keeps its start and is re-laid at the new time).
 */
export function switchOf(before: ProfileState | null, after: ProfileState): Switch | null {
  const since = before?.completedAt ? planStart(before) : null;
  if (!before || !since) return null;
  const from = goalOf(before);
  const to = goalOf(after);
  return sameAim(from, to) ? null : { from, to, since };
}
