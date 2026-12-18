import type { WeekMinutes, WeeksFirst, WeeksOptions, WeeksSettings, WeeksSettingsBody } from '@skillrx/contracts';

/** What she types (board PlanSayPhone), or the guided questions (boards PlanAsk*): which days, how long on them, anything first; then the preview. */
export type PlanStep = 'say' | 'days' | 'minutes' | 'first' | 'final';

const DAY_MS = 86_400_000;
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'] as const;

const at = (iso: string): Date => new Date(`${iso}T00:00:00Z`);
const iso = (d: Date): string => d.toISOString().slice(0, 10);
export const addDays = (day: string, n: number): string => iso(new Date(at(day).getTime() + n * DAY_MS));

/** One day of the grid: its date, its two words, and whether it can be picked. */
export interface DayCell {
  date: string;
  weekday: string;
  day: number;
  /** "Dec": a day's spoken name says its month, so a row across a month's turn is never ambiguous. */
  month: string;
  /** Today: drawn grey, never picked (a day is set from tomorrow on). */
  today: boolean;
  /** Before today, or outside `options.from`–`options.to`: no cell is drawn. */
  open: boolean;
  /** The first mock falls on it (the flag). */
  mock: boolean;
}
export interface WeekRow {
  /** "Week 3 · 15–21 Dec": the plan's week, counted from the doctor's first, as the Path names them. */
  title: string;
  cells: (DayCell | null)[];
}

/** Monday of the week a day falls in. */
const mondayOf = (day: string): string => addDays(day, -((at(day).getUTCDay() + 6) % 7));

const rangeTitle = (from: string, to: string): string => {
  const a = at(from);
  const b = at(to);
  return a.getUTCMonth() === b.getUTCMonth() ? `${a.getUTCDate()}–${b.getUTCDate()} ${MONTHS[b.getUTCMonth()]}` : `${a.getUTCDate()} ${MONTHS[a.getUTCMonth()]}–${b.getUTCDate()} ${MONTHS[b.getUTCMonth()]}`;
};

/** The plan's week today falls in (the Path's `weeks`): where question 1's rows start, and its number. */
export interface WeekAnchor {
  from: string;
  week: number;
}

/** The plan's week that holds `today`, if the Path laid one. */
export const anchorOf = (weeks: readonly { week: number; from: string; to: string }[], today: string): WeekAnchor | null => {
  const w = weeks.find((x) => x.from <= today && today <= x.to);
  return w ? { from: w.from, week: w.week } : null;
};

/** The first day of question 1's first row: the plan week's own first day (as the Path's), else this Monday. */
const rowStart = (today: string, anchor: WeekAnchor | null): string => (anchor ? anchor.from : mondayOf(today));

/**
 * The rows of question 1 (board PlanAsk1Phone): the plan's weeks as the Path lays them ("Week 3 · 15–21 Dec", so a
 * row may start on any weekday), from the week today falls in, `weeks` of them, never past `options.to`. Today is
 * grey and the days before it are left empty. With no plan week to go by, the rows run Monday to Sunday, unnumbered.
 */
export function daysGrid(options: Pick<WeeksOptions, 'today' | 'from' | 'to' | 'firstMock'>, weeks: number, anchor: WeekAnchor | null): WeekRow[] {
  const out: WeekRow[] = [];
  let start = rowStart(options.today, anchor);
  for (let w = 0; w < weeks && start <= options.to; w++) {
    const end = addDays(start, 6);
    const cells = Array.from({ length: 7 }, (_, i): DayCell | null => {
      const date = addDays(start, i);
      const today = date === options.today;
      const open = date >= options.from && date <= options.to;
      if (!today && !open) return null;
      const d = at(date);
      return { date, weekday: today ? 'Today' : WEEKDAYS[d.getUTCDay()]!, day: d.getUTCDate(), month: MONTHS[d.getUTCMonth()]!, today, open: open && !today, mock: date === options.firstMock };
    });
    const range = rangeTitle(start, end);
    out.push({ title: anchor ? `Week ${anchor.week + w} · ${range}` : range, cells });
    start = addDays(start, 7);
  }
  return out;
}

/** How many weeks the grid can show before `options.to`. */
export const weeksAvailable = (options: Pick<WeeksOptions, 'today' | 'to'>, anchor: WeekAnchor | null = null): number =>
  Math.max(1, Math.floor((at(options.to).getTime() - at(rowStart(options.today, anchor)).getTime()) / (7 * DAY_MS)) + 1);

/** Picked days as the fewest entries: touching days become one range (a body holds at most 12 entries). */
export function asEntries(days: readonly string[]): ({ date: string } | { from: string; to: string })[] {
  const sorted = [...new Set(days)].sort();
  const out: ({ date: string } | { from: string; to: string })[] = [];
  let start: string | null = null;
  let end: string | null = null;
  const flush = () => {
    if (start && end) out.push(start === end ? { date: start } : { from: start, to: end });
  };
  for (const d of sorted) {
    if (end && addDays(end, 1) === d) end = d;
    else {
      flush();
      start = d;
      end = d;
    }
  }
  flush();
  return out;
}

/** Every date a run covers. */
export const datesOf = (run: { from: string; to: string }): string[] => {
  const out: string[] = [];
  for (let d = run.from; d <= run.to; d = addDays(d, 1)) out.push(d);
  return out;
};

/** The settings as a body, with `first` replaced. */
export const withFirst = (s: WeeksSettings, first: WeeksFirst | null): WeeksSettingsBody => ({ days: s.days, first });

/** What question 3 has picked: nothing first, a part of the book, or one topic. */
export const sameFirst = (a: WeeksFirst | null, b: WeeksFirst | null): boolean =>
  a === b || (!!a && !!b && (a.kind === 'part' && b.kind === 'part' ? a.title === b.title : a.kind === 'topic' && b.kind === 'topic' && a.slug === b.slug));

/** The chips of question 2, as the server allows them; the minutes a row was set to are picked unless it is cut. */
export const minuteChoice = (m: WeekMinutes): string => (m === 0 ? 'Off' : `${m} min`);

/** The parts of question 3 matching what she typed, and the topics, at most `limit` of each. */
export function findFirst(options: Pick<WeeksOptions, 'parts' | 'topics'>, query: string, limit = 8) {
  const q = query.trim().toLowerCase();
  if (!q) return { parts: [], topics: [] };
  return {
    parts: options.parts.filter((p) => p.title.toLowerCase().includes(q)).slice(0, limit),
    topics: options.topics.filter((t) => t.title.toLowerCase().includes(q)).slice(0, limit),
  };
}

/** The steps' dots: 1 to 3 for the questions; the preview has none. */
export const stepNumber = (s: PlanStep): number => (s === 'days' ? 1 : s === 'minutes' ? 2 : 3);

/** A body holds at most this many entries (`WEEKS_MAX_ENTRIES`): days that do not touch count one each. */
export const tooManyDays = (days: readonly string[], max: number): boolean => asEntries(days).length > max;

/** "Sun 27 Dec", without the device's own date format (Hermes prints others). */
export const dayWords = (day: string): string => {
  const d = at(day);
  return `${WEEKDAYS[d.getUTCDay()]} ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
};
