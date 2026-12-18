import { addDays, readingDate } from '@skillrx/contracts';

/**
 * "Away" (lean plan rules 3 and 4, R1-211): the reading days since the doctor was last seen, studying or opening the
 * app. A day she set off is never a day away, and neither is a recall-only day (rating cards is study). Pure.
 */

/** After this many days away the daily reminder stops, until she opens the app again (the day-7 nudge is the last). */
export const AWAY_STOP_DAYS = 7;
/** Days are counted no further than this: no rule needs more. */
const COUNT_LIMIT = 31;

/** The latest of the moments the doctor was seen (null ones left out); null when there is none. */
export function lastSeen(...moments: ReadonlyArray<Date | null | undefined>): Date | null {
  let out: Date | null = null;
  for (const m of moments) if (m && (!out || m > out)) out = m;
  return out;
}

/**
 * The reading days she has been away on by reading day `today`, today included: each reading day after the one she
 * was last seen on (in her zone; the day turns at 4 am), not counting days she set off. 0 when she was seen today or
 * was never seen (no evidence: she is not treated as away). Counted up to 31.
 */
export function awayDays(seen: Date | null, tz: string, today: string, offDates: ReadonlySet<string> = new Set()): number {
  if (!seen) return 0;
  let n = 0;
  for (let d = addDays(readingDate(seen, tz), 1); d <= today && n < COUNT_LIMIT; d = addDays(d, 1)) if (!offDates.has(d)) n++;
  return n;
}

/** The reading days between the day she was last seen and `today`, days off included: an upper bound of `awayDays`. */
export function daysSince(seen: Date | null, tz: string, today: string): number {
  if (!seen) return 0;
  const from = readingDate(seen, tz);
  return from >= today ? 0 : Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000);
}

/** True when the daily reminder has stopped: more than 7 days away. */
export const reminderStopped = (away: number): boolean => away > AWAY_STOP_DAYS;
