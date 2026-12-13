import { addDays, DAILY_MINUTES, daysBetween, monthsBetween, weekday, type DailyMinutes, type PathPreview } from '@skillrx/contracts';

/**
 * The path preview the goal step shows under the daily-time chips (docs/domains/path.md). The planner hands in the
 * length of one pass through the path at the doctor's depth (`pass`): the live notes' minutes, or the curriculum's
 * planned pass while the published notes add up to less (`provisional`).
 *
 * - The last 20% of the time to the exam (at most 90 days) is kept for mocks and final revision, so
 *   planDays = daysLeft − min(90, ⌊0.2 · daysLeft⌋).
 * - rounds = ⌊planDays · dailyMinutes / pass⌋ (0 when even one pass does not fit).
 * - pathDoneBy = today + ⌈rounds · pass / dailyMinutes⌉ days (with 0 rounds: one pass, which ends after the exam).
 * - firstMock = the first Sunday at least 21 days after the plan starts, or half-way to the exam when that is sooner.
 *
 * With the Medicine plan of 5,100 minutes the approved board's example holds (first-year MD Medicine resident, May
 * 2028 exit exam, seen on 10 Dec 2026: 15 min → 1 round, 30 → 2, 45 → 3; done by Nov 2027; first mock 3 Jan).
 */
const BUFFER_SHARE = 0.2;
const BUFFER_MAX_DAYS = 90;
const FIRST_MOCK_AFTER_DAYS = 21;

/** Days kept for working through the path: the rest, up to the exam, is mocks and final revision. */
export const planDays = (daysLeft: number): number => daysLeft - Math.min(BUFFER_MAX_DAYS, Math.floor(daysLeft * BUFFER_SHARE));

export const roundsFor = (daysLeft: number, minutes: number, pass: number): number =>
  Math.max(0, Math.floor((Math.max(0, planDays(daysLeft)) * minutes) / Math.max(1, pass)));

/** The first mock: a Sunday at least three weeks after `start`, or half-way from `start` to the exam if that is sooner. */
export function firstMockFrom(start: string, targetDate: string): string {
  let d = addDays(start, FIRST_MOCK_AFTER_DAYS);
  while (weekday(d) !== 0) d = addDays(d, 1);
  return daysBetween(d, targetDate) <= 0 ? addDays(start, Math.floor(Math.max(0, daysBetween(start, targetDate)) / 2)) : d;
}

/** The first mock while it is still ahead of `today` and before the exam; else null. */
export function firstMockAhead(start: string, today: string, targetDate: string): string | null {
  const mock = firstMockFrom(start, targetDate);
  return mock > today && mock < targetDate ? mock : null;
}

export function previewFor(today: string, targetDate: string, minutes: DailyMinutes, pass: number, provisional: boolean): PathPreview {
  const daysLeft = Math.max(0, daysBetween(today, targetDate));
  const rounds = roundsFor(daysLeft, minutes, pass);
  const passDays = Math.ceil((Math.max(1, rounds) * pass) / minutes);
  return {
    monthsLeft: monthsBetween(today, targetDate),
    daysLeft,
    rounds,
    pathDoneBy: addDays(today, passDays),
    firstMock: firstMockFrom(today, targetDate),
    roundsByMinutes: DAILY_MINUTES.map((m) => ({ minutes: m, rounds: roundsFor(daysLeft, m, pass) })),
    provisional,
  };
}
