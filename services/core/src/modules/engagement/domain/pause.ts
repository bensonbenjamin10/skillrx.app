import { addDays, readingDate } from '@skillrx/contracts';
import { offsetAt, reminderInstant } from './schedule';

const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;
export const PAUSE_MS = { day: DAY_MS, week: 7 * DAY_MS } as const;
export type PauseSpan = keyof typeof PAUSE_MS;

/**
 * Where a pause ends (R1-212, design pass P1): at her reminder time, the first one at least a day (or a week) from now,
 * so it reads "Paused until tomorrow, 9 pm" and that reminder is the first to come again (the gate lets a reminder due
 * at the pause's end through). With no reminder, a day (or week) from now rounded up to the hour on her clock. Pure.
 */
export function pauseEnd(now: Date, span: PauseSpan, tz: string, reminderTime: string | null): Date {
  const earliest = now.getTime() + PAUSE_MS[span];
  if (reminderTime) {
    const day = readingDate(new Date(earliest), tz);
    for (const d of [addDays(day, -1), day, addDays(day, 1)]) {
      const at = reminderInstant(d, reminderTime, tz);
      if (at.getTime() >= earliest) return at;
    }
  }
  const offset = offsetAt(earliest, tz);
  return new Date(Math.ceil((earliest + offset) / HOUR_MS) * HOUR_MS - offset);
}

/**
 * A pause's end when she changes her reminder while paused (review M1): the new reminder time on the reading day the
 * pause was to end, so the pause still skips the days it skipped and the panel names a time a reminder comes at. With
 * the reminder turned off the end stays. Pure.
 */
export function movedPauseEnd(end: Date, tz: string, reminderTime: string | null): Date {
  return reminderTime ? reminderInstant(readingDate(end, tz), reminderTime, tz) : end;
}
