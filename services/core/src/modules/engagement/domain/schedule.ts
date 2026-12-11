import { addDays, DAY_START_HOUR, readingDate } from '@skillrx/contracts';

/**
 * When a doctor's daily reminder is due (R1-13). Pure: the clock and the zone come in. Every wall-clock reading is
 * made with Intl in the zone the doctor's device sent (path stores only zones the runtime knows).
 */

/** A missed reminder (the server was down at the time) is still sent up to this late, never later. */
export const LATE_MS = 2 * 60 * 60 * 1000;
const MINUTE_MS = 60_000;

/**
 * Intl formatters, one per zone and kind, made once: building an `Intl.DateTimeFormat` costs far more than using one,
 * and the tick reads the same few zones every minute. Zones are the handful doctors' devices sent, so this stays small.
 */
const partsFormats = new Map<string, Intl.DateTimeFormat>();
const clockFormats = new Map<string, Intl.DateTimeFormat>();
function partsFormat(tz: string): Intl.DateTimeFormat {
  let f = partsFormats.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' });
    partsFormats.set(tz, f);
  }
  return f;
}
function clockFormat(tz: string): Intl.DateTimeFormat {
  let f = clockFormats.get(tz);
  if (!f) {
    f = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
    clockFormats.set(tz, f);
  }
  return f;
}

/** The zone's offset at instant `t`: its wall clock read as UTC, minus `t` (ms; India is +5:30). */
export function offsetAt(t: number, tz: string): number {
  const parts = partsFormat(tz).formatToParts(new Date(t));
  const n = (type: Intl.DateTimeFormatPartTypes): number => Number(parts.find((p) => p.type === type)!.value);
  return Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')) - Math.floor(t / 1000) * 1000;
}

/**
 * The instant the wall clock in `tz` reads `time` ("HH:MM") on `date` (YYYY-MM-DD). When the clocks go back and the
 * time happens twice, the first; when they go forward over it (a time that never happens), that time read on the old
 * offset, which the new clock shows an hour later (New York's 02:30 on the spring-forward night is 03:30 EDT).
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
  return dueTimes(now, tz, [time], lateMs).get(time) ?? null;
}

const hhmm = (minuteOfDay: number): string => `${String(Math.floor(minuteOfDay / 60)).padStart(2, '0')}:${String(minuteOfDay % 60).padStart(2, '0')}`;
const minuteOf = (clock: string): number => Number(clock.slice(0, 2)) * 60 + Number(clock.slice(3, 5));

/**
 * The wall-clock times ("HH:MM") that can be due at `now`: every time the zone showed over the late window, and every
 * time the clocks jumped over in it (the spring-forward hour: a 02:30 reminder on that night fires just after the jump,
 * so 02:00–02:59 must be asked for even though no clock showed them). A superset, for the audience lookup; the exact
 * rule (`dueTimes`) then decides each time.
 */
export function windowTimes(now: Date, tz: string, lateMs = LATE_MS): string[] {
  const fmt = clockFormat(tz);
  const out = new Set<string>();
  let prev: number | null = null;
  for (let t = now.getTime() - lateMs - MINUTE_MS; t <= now.getTime(); t += MINUTE_MS) {
    const clock = fmt.format(new Date(t));
    const m = minuteOf(clock);
    out.add(clock);
    // A jump forward of more than a minute (never more than a few hours): the minutes in between were skipped.
    if (prev !== null) {
      const step = (m - prev + 1440) % 1440;
      if (step > 1 && step <= 180) for (let k = 1; k < step; k++) out.add(hhmm((prev + k) % 1440));
    }
    prev = m;
  }
  return [...out].sort();
}

/**
 * The reminders due at `now` in one zone, for each distinct reminder time asked about (not per doctor: the tick may
 * hold thousands of doctors at 21:00, and each reading of a zone's clock costs). The zone's reading day is read once.
 * Times not due are left out.
 */
export function dueTimes(now: Date, tz: string, times: Iterable<string>, lateMs = LATE_MS): Map<string, DueReminder> {
  const readingDay = readingDate(now, tz);
  const out = new Map<string, DueReminder>();
  for (const time of new Set(times)) {
    const dueAt = reminderInstant(readingDay, time, tz);
    const late = now.getTime() - dueAt.getTime();
    if (late >= 0 && late < lateMs) out.set(time, { readingDay, dueAt });
  }
  return out;
}

/** What the planner needs of a doctor: their reminder time and when they set it (null: no limit). */
export interface Timed {
  time: string;
  setAt: Date | null;
}

/**
 * The doctors in one zone whose reminder is due at `now`, with their reading day and due instant. The rule runs once
 * per distinct time (`dueTimes`), never per doctor. A due instant earlier than when the doctor set the reminder is
 * not sent: a time chosen after it had already passed today starts tomorrow.
 */
export function planDue<T extends Timed>(now: Date, tz: string, subs: readonly T[], lateMs = LATE_MS): Array<{ sub: T } & DueReminder> {
  if (!subs.length) return [];
  const due = dueTimes(now, tz, subs.map((s) => s.time), lateMs);
  const out: Array<{ sub: T } & DueReminder> = [];
  for (const sub of subs) {
    const d = due.get(sub.time);
    if (d && !(sub.setAt && d.dueAt.getTime() < sub.setAt.getTime())) out.push({ sub, ...d });
  }
  return out;
}
