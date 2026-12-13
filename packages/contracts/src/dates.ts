/**
 * Calendar dates as ISO strings (YYYY-MM-DD), in India time. Shared by the server (exam calendars, the path preview)
 * and the app (showing them), so both count days the same way. Pure: no clock is read here.
 */
const DAY_MS = 86_400_000;
const IST_OFFSET_MS = 330 * 60_000;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const toUtc = (iso: string): number => Date.parse(`${iso}T00:00:00Z`);
const fromUtc = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

/** Today's date in India at `now`. */
export const indiaToday = (now: Date): string => fromUtc(now.getTime() + IST_OFFSET_MS);

export const addDays = (iso: string, days: number): string => fromUtc(toUtc(iso) + days * DAY_MS);

/** Whole days from `a` to `b` (negative when `b` is earlier). */
export const daysBetween = (a: string, b: string): number => Math.round((toUtc(b) - toUtc(a)) / DAY_MS);

/** The given day of the month `months` after `iso`'s month (day clamped to that month's length). */
export function addMonths(iso: string, months: number, day: number): string {
  const d = new Date(toUtc(iso));
  const first = Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, 1);
  const f = new Date(first);
  const last = new Date(Date.UTC(f.getUTCFullYear(), f.getUTCMonth() + 1, 0)).getUTCDate();
  return fromUtc(Date.UTC(f.getUTCFullYear(), f.getUTCMonth(), Math.min(day, last)));
}

/** Whole calendar months from `a` to `b`, counting a month only once its day is reached. Never negative. */
export function monthsBetween(a: string, b: string): number {
  const [ay, am, ad] = a.split('-').map(Number) as [number, number, number];
  const [by, bm, bd] = b.split('-').map(Number) as [number, number, number];
  const m = (by - ay) * 12 + (bm - am) - (bd < ad ? 1 : 0);
  return Math.max(0, m);
}

/** 0 = Sunday … 6 = Saturday. */
export const weekday = (iso: string): number => new Date(toUtc(iso)).getUTCDay();

/** "May 2028". */
export function formatMonthYear(iso: string): string {
  const [y, m] = iso.split('-').map(Number) as [number, number];
  return `${MONTHS[m - 1]} ${y}`;
}

/** "3 Jan", or "3 Jan 2028" when `withYear`. */
export function formatDayMonth(iso: string, withYear = false): string {
  const [y, m, d] = iso.split('-').map(Number) as [number, number, number];
  return `${d} ${MONTHS[m - 1]}${withYear ? ` ${y}` : ''}`;
}

/** An exam date further out than this is a typo, not a plan. The server refuses it; the app's stepper stops there. */
export const MAX_EXAM_YEARS_AHEAD = 6;

/** The latest exam date accepted on India date `today`. */
export const latestExamDate = (today: string): string => addDays(today, MAX_EXAM_YEARS_AHEAD * 366);

/** The India time zone: the default for a doctor who has not told us theirs. */
export const INDIA_TIME_ZONE = 'Asia/Kolkata';

/** True when `tz` is an IANA time zone this runtime knows. */
export function isTimeZone(tz: string): boolean {
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

/**
 * Old IANA names that ICU still reports as canonical (a browser in India says "Asia/Calcutta") but that a database
 * built without tzdata's backward links does not know. We store the current name.
 */
const LEGACY_ZONES: Readonly<Record<string, string>> = {
  'Asia/Calcutta': 'Asia/Kolkata',
  'Asia/Katmandu': 'Asia/Kathmandu',
  'Asia/Saigon': 'Asia/Ho_Chi_Minh',
  'Asia/Rangoon': 'Asia/Yangon',
  'Asia/Dacca': 'Asia/Dhaka',
  'Asia/Thimbu': 'Asia/Thimphu',
  'Europe/Kiev': 'Europe/Kyiv',
  'America/Buenos_Aires': 'America/Argentina/Buenos_Aires',
  'Pacific/Truk': 'Pacific/Chuuk',
};

/** The current IANA name for `tz` (legacy aliases mapped forward; anything else unchanged). */
export const canonicalTimeZone = (tz: string): string => LEGACY_ZONES[tz] ?? tz;

/**
 * One formatter of each kind per zone (null: not a zone this runtime knows). Building a formatter costs far more than
 * using one, and the planner asks for a date for every note and every finish. en-CA formats a date as YYYY-MM-DD.
 */
const FORMATS = {
  day: { locale: 'en-CA', options: { year: 'numeric', month: '2-digit', day: '2-digit' } },
  hour: { locale: 'en-GB', options: { hour: '2-digit', hourCycle: 'h23' } },
} as const satisfies Record<string, { locale: string; options: Intl.DateTimeFormatOptions }>;
const kept = new Map<string, Intl.DateTimeFormat | null>();
function formatOf(kind: keyof typeof FORMATS, tz: string): Intl.DateTimeFormat | null {
  const key = `${kind} ${tz}`;
  const had = kept.get(key);
  if (had !== undefined) return had;
  let made: Intl.DateTimeFormat | null = null;
  try {
    made = new Intl.DateTimeFormat(FORMATS[kind].locale, { timeZone: tz, ...FORMATS[kind].options });
  } catch {
    made = null;
  }
  // Names come from saved settings, so there are few; the bound only keeps a stray caller from growing the map.
  if (kept.size >= 1000) kept.clear();
  kept.set(key, made);
  return made;
}

/** The calendar date at `now` in time zone `tz` (India when `tz` is unknown). */
export function dateInZone(now: Date, tz: string): string {
  return formatOf('day', tz)?.format(now) ?? indiaToday(now);
}

/**
 * A reading day starts at 4 am in the doctor's zone: the plan's day, Today's, the meter's, recall's and the reminder's
 * (path.md, billing.md, learning.md). 4 am, not 6 (Benson, 13 Dec 2026, D-56): a doctor who reads around dawn, 5:50 to
 * 6:20 every morning, is in one day, and hardly anyone reads across 4 am.
 */
export const DAY_START_HOUR = 4;

/**
 * The doctor's reading day at `now`: the local date in `tz`, where the day turns at `startHour` (India when `tz` is
 * unknown). Shared so the app can tell, as the server does, whether a recall session is still today's.
 */
export function readingDate(now: Date, tz: string, startHour = DAY_START_HOUR): string {
  const zone = formatOf('hour', tz) ? tz : INDIA_TIME_ZONE;
  const hour = Number(formatOf('hour', zone)!.format(now));
  const date = dateInZone(now, zone);
  return hour < startHour ? addDays(date, -1) : date;
}
