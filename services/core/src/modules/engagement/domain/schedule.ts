import { addDays, DAY_START_HOUR, readingDate } from '@skillrx/contracts';

/**
 * When a doctor's daily reminder is due (R1-13). Pure: the clock and the zone come in. Every wall-clock reading is
 * made with Intl in the zone the doctor's device sent (path stores only zones the runtime knows).
 */

/** A missed reminder (the server was down at the time) is still sent up to this late, never later. */
export const LATE_MS = 2 * 60 * 60 * 1000;
const MINUTE_MS = 60_000;

/** The zone's offset at instant `t`: its wall clock read as UTC, minus `t` (ms; India is +5:30). */
export function offsetAt(t: number, tz: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz,
    hourCycle: 'h23',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  }).formatToParts(new Date(t));
  const n = (type: Intl.DateTimeFormatPartTypes): number => Number(parts.find((p) => p.type === type)!.value);
  return Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')) - Math.floor(t / 1000) * 1000;
}

/**
 * The instant the wall clock in `tz` reads `time` ("HH:MM") on `date` (YYYY-MM-DD). When the clocks go back and the
 * time happens twice, the first; when they go forward over it (a time that never happens), the moment after the jump.
 */
export function wallClockInstant(date: string, time: string, tz: string): Date {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  const [h, mi] = time.split(':').map(Number) as [number, number];
  const wall = Date.UTC(y, m - 1, d, h, mi);
  const o1 = offsetAt(wall, tz);
  const t1 = wall - o1;
  const o2 = offsetAt(t1, tz);
  if (o2 === o1) return new Date(t1);
  const t2 = wall - o2;
  return new Date(offsetAt(t2, tz) === o2 ? t2 : Math.max(t1, t2));
}

/**
 * The reminder's instant on reading day `day` (contracts `readingDate`: the day turns at 6 am). A time before 6 am
 * belongs to the night that ends the reading day, so it falls on the next calendar date.
 */
export function reminderInstant(day: string, time: string, tz: string, startHour = DAY_START_HOUR): Date {
  const hour = Number(time.slice(0, 2));
  return wallClockInstant(hour < startHour ? addDays(day, 1) : day, time, tz);
}

export interface DueReminder {
  readingDay: string;
  dueAt: Date;
}

/**
 * The reminder due at `now`, if any: the doctor's reading day at `now`, when its reminder instant has passed by less
 * than LATE_MS. The late window never crosses into the next reading day (that day has its own reminder).
 */
export function dueReminder(now: Date, time: string, tz: string, lateMs = LATE_MS): DueReminder | null {
  const readingDay = readingDate(now, tz);
  const dueAt = reminderInstant(readingDay, time, tz);
  const late = now.getTime() - dueAt.getTime();
  return late >= 0 && late < lateMs ? { readingDay, dueAt } : null;
}

/**
 * The wall-clock times ("HH:MM") the zone showed over the late window up to `now`: a superset of the reminder times
 * that can be due now, for the audience lookup. `dueReminder` then decides each doctor exactly.
 */
export function windowTimes(now: Date, tz: string, lateMs = LATE_MS): string[] {
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const out = new Set<string>();
  for (let t = now.getTime(); t > now.getTime() - lateMs - MINUTE_MS; t -= MINUTE_MS) out.add(fmt.format(new Date(t)));
  return [...out].sort();
}
