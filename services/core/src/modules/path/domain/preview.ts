import { addDays, DAILY_MINUTES, daysBetween, monthsBetween, weekday, type DailyMinutes, type PathPreview } from '@skillrx/contracts';

/**
 * PROVISIONAL path preview, until the planner (R1-06) plans from the real topic map (R1-02). Kept deliberately simple
 * and documented in docs/domains/path.md:
 *
 * - One pass through the path takes PASS_MINUTES of reading and questions.
 * - The last 20% of the time to the exam (at most 90 days) is kept for mocks and final revision, so
 *   planDays = daysLeft − min(90, ⌊0.2 · daysLeft⌋).
 * - rounds = ⌊planDays · dailyMinutes / PASS_MINUTES⌋ (0 when even one pass does not fit).
 * - pathDoneBy = today + ⌈rounds · PASS_MINUTES / dailyMinutes⌉ days (with 0 rounds: one pass, which ends after the exam).
 * - firstMock = the first Sunday at least 21 days from today, or half-way to the exam when that is sooner.
 *
 * PASS_MINUTES is set so the approved board's example holds (first-year MD Medicine resident, May 2028 exit exam,
 * seen on 10 Dec 2026: 15 min → 1 round, 30 → 2, 45 → 3; done by Nov 2027; first mock 3 Jan).
 */
export const PASS_MINUTES = 5100;
const BUFFER_SHARE = 0.2;
const BUFFER_MAX_DAYS = 90;
const FIRST_MOCK_AFTER_DAYS = 21;

const planDays = (daysLeft: number): number => daysLeft - Math.min(BUFFER_MAX_DAYS, Math.floor(daysLeft * BUFFER_SHARE));

export const roundsFor = (daysLeft: number, minutes: number): number =>
  Math.max(0, Math.floor((Math.max(0, planDays(daysLeft)) * minutes) / PASS_MINUTES));

export function previewFor(today: string, targetDate: string, minutes: DailyMinutes): PathPreview {
  const daysLeft = Math.max(0, daysBetween(today, targetDate));
  const rounds = roundsFor(daysLeft, minutes);
  const passDays = Math.ceil((Math.max(1, rounds) * PASS_MINUTES) / minutes);
  let firstMock = addDays(today, FIRST_MOCK_AFTER_DAYS);
  while (weekday(firstMock) !== 0) firstMock = addDays(firstMock, 1);
  if (daysBetween(firstMock, targetDate) <= 0) firstMock = addDays(today, Math.floor(daysLeft / 2));
  return {
    monthsLeft: monthsBetween(today, targetDate),
    daysLeft,
    rounds,
    pathDoneBy: addDays(today, passDays),
    firstMock,
    roundsByMinutes: DAILY_MINUTES.map((m) => ({ minutes: m, rounds: roundsFor(daysLeft, m) })),
    provisional: true,
  };
}
