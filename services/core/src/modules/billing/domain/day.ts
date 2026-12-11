import { addDays, INDIA_TIME_ZONE, isTimeZone } from '@skillrx/contracts';

/**
 * Reading days: the meter's day runs from the configured hour in the doctor's zone to the same hour the next day.
 * Pure: the clock and the zone are arguments.
 */
export interface DayWindow {
  /** The calendar date, in the zone, on which the day starts. */
  localDate: string;
  timezone: string;
  startsAt: Date;
  endsAt: Date;
}

const HOUR_MS = 3_600_000;

/** The wall clock in `tz` at `at`, as if it were UTC (y, m, d, h, min, s). */
function wallMs(at: number, tz: string): number {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit',
  }).formatToParts(new Date(at));
  const n = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second'));
}

/** The instant at which the wall clock in `tz` reads `date` at `hour`:00 (the first such instant around a DST jump). */
export function zonedInstant(date: string, hour: number, tz: string): Date {
  const [y, m, d] = date.split('-').map(Number) as [number, number, number];
  const guess = Date.UTC(y, m - 1, d, hour);
  const first = guess - (wallMs(guess, tz) - guess);
  return new Date(guess - (wallMs(first, tz) - first));
}

/** The reading day that contains `now` in `tz` (India when `tz` is not a known zone). */
export function dayAt(now: Date, tz: string, startHour: number): DayWindow {
  const zone = isTimeZone(tz) ? tz : INDIA_TIME_ZONE;
  const wall = new Date(wallMs(now.getTime() - (now.getTime() % 1000), zone));
  const today = wall.toISOString().slice(0, 10);
  const localDate = wall.getUTCHours() < startHour ? addDays(today, -1) : today;
  const startsAt = zonedInstant(localDate, startHour, zone);
  const endsAt = zonedInstant(addDays(localDate, 1), startHour, zone);
  // A DST jump can move the wall clock past the start hour; never return a day that does not contain now.
  if (now < startsAt) return { localDate: addDays(localDate, -1), timezone: zone, startsAt: zonedInstant(addDays(localDate, -1), startHour, zone), endsAt: startsAt };
  if (now >= endsAt) return { localDate: addDays(localDate, 1), timezone: zone, startsAt: endsAt, endsAt: new Date(endsAt.getTime() + 24 * HOUR_MS) };
  return { localDate, timezone: zone, startsAt, endsAt };
}

/** A reading day lasts at least this long, whatever the zone does (R1-08 review H2). */
export const MIN_DAY_HOURS = 20;

/**
 * The day to open at `now`, given the doctor's last day. A day is never cut short and never too short:
 * - it starts no earlier than the last one ended, so moving the profile's zone east cannot buy a second day;
 * - it ends at the start hour in the (new) zone, but at least {@link MIN_DAY_HOURS} after it starts: when the next start
 *   hour is closer than that (the zone moved west, or a traveller landed), it runs on to the following one.
 * So day starts are at least 20 h apart: zone hopping earns at most one free credit per 20 h, and a traveller gets one
 * long day while their days move to the new zone, never two credits in an evening.
 */
export function nextDay(now: Date, tz: string, startHour: number, last: { startsAt: Date; endsAt: Date } | null): DayWindow {
  const day = dayAt(now, tz, startHour);
  const startsAt = last && last.endsAt > day.startsAt ? last.endsAt : day.startsAt;
  let endsAt = day.endsAt;
  for (let k = 2; endsAt.getTime() - startsAt.getTime() < MIN_DAY_HOURS * HOUR_MS; k++) endsAt = zonedInstant(addDays(day.localDate, k), startHour, day.timezone);
  return { ...day, startsAt, endsAt };
}
