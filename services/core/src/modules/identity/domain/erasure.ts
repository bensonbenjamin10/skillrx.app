import { addDays, dateInZone, daysBetween } from '@skillrx/contracts';

/**
 * Delete my account: the dates (R1-43, ADR-0019). Pure: the clock, the zone and the window are arguments.
 *
 * The doctor is told a date, in their own calendar. The deletion must never run before that date has begun for
 * them, wherever they are by then, so the server waits for 12:00 UTC of it: at that moment the day before has ended
 * in every time zone on earth (the latest, UTC−12, is then at midnight).
 */

/** The second pass runs this long after the doctor's row went: an access token lives 15 minutes, plus a margin. */
export const SECOND_PASS_AFTER_MS = 20 * 60_000;

export interface Due {
  /** The date the screens show: the doctor's local date at the ask, plus the window. */
  dueOn: string;
  /** No erasure before this. With no window: now. */
  eraseAfter: Date;
}

/** When a request made at `now` by a doctor in `zone` falls due. */
export function dueOf(now: Date, zone: string, windowDays: number): Due {
  const dueOn = addDays(dateInZone(now, zone), windowDays);
  return { dueOn, eraseAfter: windowDays === 0 ? now : new Date(`${dueOn}T12:00:00Z`) };
}

/** Whole days from the doctor's today to the date, never below 0 (the date itself is 0: "Last chance to keep it"). */
export const daysLeft = (dueOn: string, now: Date, zone: string): number => Math.max(0, daysBetween(dateInZone(now, zone), dueOn));
