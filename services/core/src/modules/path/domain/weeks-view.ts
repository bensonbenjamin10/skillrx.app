import { addDays, daysBetween, formatDayMonth, WEEK_MINUTES, weekday, type DailyMinutes, type WeeksOptions, type WeeksRun, type WeeksSettings, type YourWeeks } from '@skillrx/contracts';
import { firstNow, standingOf, windowOf, type FreeLimit, type PathTopic, type StoredWeeks, type WeeksContext } from './weeks';

/**
 * "Your weeks" as the doctor reads it, pure: every word the Path, Me and the guided questions show of the settings.
 * One date rule for all of Rx's plan sentences: weekday, day, month ("Tue 15 Dec"); the year only for a day far off.
 */

export const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

/** "Tue 15 Dec". */
export const dayWord = (iso: string): string => `${WEEKDAYS[weekday(iso)]} ${formatDayMonth(iso)}`;

/** A day this far ahead, or further, is said with its year: the path of a whole book runs past next December. */
const YEAR_SAID_FROM_DAYS = 300;
/** A day that may be far off (a finish, an exam): "Sat 26 Dec", and "Mon 14 Feb 2028" from 300 days ahead of `today`. */
export const dayFar = (iso: string, today: string): string => (daysBetween(today, iso) >= YEAR_SAID_FROM_DAYS ? `${WEEKDAYS[weekday(iso)]} ${formatDayMonth(iso, true)}` : dayWord(iso));

/** "Fri 18 Dec", "Tue 15 to Thu 17 Dec", "Wed 30 Dec to Sat 2 Jan". */
export function runWord(r: Pick<WeeksRun, 'from' | 'to'>): string {
  if (r.from === r.to) return dayWord(r.from);
  const sameMonth = r.from.slice(0, 7) === r.to.slice(0, 7);
  return `${sameMonth ? `${WEEKDAYS[weekday(r.from)]} ${Number(r.from.slice(8))}` : dayWord(r.from)} to ${dayWord(r.to)}`;
}

/** A row's value: "Off", "15 min" for one day, "15 min a day" for a run. */
const valueOf = (r: WeeksRun): string => (r.minutes === 0 ? 'Off' : r.from === r.to ? `${r.minutes} min` : `${r.minutes} min a day`);
/** A run of days at the minutes they will be laid at (a free reading limit need not be one of the choices). */
type LaidRun = { from: string; to: string; minutes: number };
/** A run inside the Path's sentence: "15 min on Tue 15 to Thu 17 Dec", "off on Fri 18 Dec". */
const phraseOf = (r: LaidRun): string => `${r.minutes === 0 ? 'off' : `${r.minutes} min`} on ${runWord(r)}`;

/** Who reads the words: their reading day, their daily time, and their free reading limit when one holds. */
export interface WeeksReader {
  today: string;
  dailyMinutes: number;
  free: FreeLimit | null;
}

/**
 * Whether a run is cut: longer than the doctor's limit, and not laid already. (A day ahead is laid only when the
 * doctor's time zone moved back after Today laid it; its minutes are then the day's for good, as `laidMinutes` has it.)
 */
function cutOf(s: StoredWeeks, r: WeeksReader): (run: WeeksRun) => boolean {
  const limit = r.free?.limit ?? null;
  if (limit === null) return () => false;
  const laid = new Set(s.days.filter((d) => d.laid).map((d) => d.date));
  return (run) => {
    if (run.minutes <= limit) return false;
    for (let d = run.from; d <= run.to; d = addDays(d, 1)) if (!laid.has(d)) return true;
    return false;
  };
}

/**
 * The runs the Path's sentence names: each at the minutes it will be laid at (a cut run, at the limit), without
 * those laid at the daily time, which are ordinary days. Runs that then touch at the same minutes are one.
 */
function laidRuns(runs: readonly WeeksRun[], r: WeeksReader, isCut: (run: WeeksRun) => boolean): LaidRun[] {
  const out: LaidRun[] = [];
  for (const run of runs) {
    const minutes = r.free && isCut(run) ? r.free.limit : run.minutes;
    if (minutes === r.dailyMinutes) continue;
    const last = out.at(-1);
    if (last && last.minutes === minutes && addDays(last.to, 1) === run.from) last.to = run.to;
    else out.push({ from: run.from, to: run.to, minutes });
  }
  return out;
}

/** The Path's sentence holds this many things, then "and N more". */
const LINE_HOLDS = 2;

/**
 * What the Path and Me show (`YourWeeks`): the set days from tomorrow on as rows, and the row for what is first while
 * something unread is left in it. Null when there is neither.
 *
 * Me says what the doctor set, and what it is for now; the Path says only what will happen (design rule, D-67). So
 * a row keeps its set minutes and, when it is cut, adds "30 min for now."; the sentence names days at their laid
 * minutes and is null when nothing is left to name.
 */
export function yourWeeksOf(settings: WeeksSettings, s: StoredWeeks, topics: readonly PathTopic[], r: WeeksReader): YourWeeks | null {
  const today = r.today;
  const chosen = firstNow(s);
  const standing = chosen ? standingOf(chosen, topics) : null;
  const from = s.firsts.at(-1)?.from ?? today;
  const first = standing && standing.unread > 0 ? { label: standing.label, from, line: from > today ? `Read first, from ${dayWord(from)}` : 'Read first' } : null;
  if (!settings.days.length && !first) return null;
  const isCut = cutOf(s, r);
  const said = [...laidRuns(settings.days, r, isCut).map(phraseOf), ...(first ? [`${first.label} first`] : [])];
  const more = said.length - LINE_HOLDS;
  const line = said.length ? `Your weeks: ${said.slice(0, LINE_HOLDS).join(', ')}${more > 0 ? ` and ${more} more` : ''}` : null;
  const limit = r.free?.limit ?? null;
  const rows = settings.days.map((run) => {
    const cut = isCut(run);
    return { ...run, label: runWord(run), value: valueOf(run), cut, note: cut ? `${limit} min for now.` : null };
  });
  return { line, rows, note: r.free && rows.some((row) => row.cut) ? minutesNote(r.free.limit, r.free.freeMinutesPerDay) : null, first };
}

/**
 * The words for the set days of one week of the plan (`PathWeek.set`): the runs the Path's sentence names, cut to
 * the week ("15 min on Tue 15 to Thu 17 Dec"); null for a week with none.
 */
export function weekSetOf(settings: WeeksSettings, s: StoredWeeks, r: WeeksReader): (from: string, to: string) => string | null {
  const runs = laidRuns(settings.days, r, cutOf(s, r));
  return (from, to) => {
    const said = runs.filter((run) => run.from <= to && run.to >= from).map((run) => phraseOf({ ...run, from: run.from < from ? from : run.from, to: run.to > to ? to : run.to }));
    const more = said.length - LINE_HOLDS;
    return said.length ? `${said.slice(0, LINE_HOLDS).join(', ')}${more > 0 ? ` and ${more} more` : ''}` : null;
  };
}

/** "45 min", "45 and 60 min", "30, 45 and 60 min". */
const listed = (minutes: readonly number[]): string => (minutes.length < 2 ? `${minutes[0]} min` : `${minutes.slice(0, -1).join(', ')} and ${minutes.at(-1)} min`);

/** The line under the minute choices when free reading does not allow one of them; null when all are allowed. */
export function minutesNote(limit: number | null, freeMinutesPerDay: number): string | null {
  const over = limit === null ? [] : WEEK_MINUTES.filter((m) => m > limit);
  if (!over.length) return null;
  if (freeMinutesPerDay === 0) return 'Reading more needs a subscription.';
  return `${listed(over)} ${over.length === 1 ? 'needs' : 'need'} a subscription.`;
}

/** The unread topics the guided questions list, at most. */
const TOPICS_LISTED = 600;

/** The longest subject name the third example uses (the board's "Neurology first, my posting starts 21 Dec"). */
const EXAMPLE_SUBJECT_MAX = 24;

/**
 * What she could type, on her own dates (the board's chips: "Nights Tue 15 to Thu 17 Dec", "A day off on Fri 18
 * Dec", "Neurology first, my posting starts 21 Dec"): the Tuesday to Thursday of next week, the Friday after them,
 * and a later subject of her book with the Monday after. One is left out when its days cannot be set, and the
 * third when her book has no later subject ahead whose name is short enough to read as one.
 */
export function examplesOf(w: { today: string; from: string; to: string }, parts: ReadonlyArray<{ title: string }>): string[] {
  // Next week's Monday: the first Monday after today.
  const monday = addDays(w.today, ((8 - weekday(w.today)) % 7) || 7);
  const [tue, thu, fri, next] = [addDays(monday, 1), addDays(monday, 3), addDays(monday, 4), addDays(monday, 7)];
  const can = (d: string): boolean => d >= w.from && d <= w.to;
  // A subject short enough to read as one ("Neurology"), not a long part title that runs off a phone's chip.
  const later = parts.slice(1).find((p) => p.title.length <= EXAMPLE_SUBJECT_MAX)?.title ?? null;
  return [
    ...(can(tue) && can(thu) ? [`Nights ${runWord({ from: tue, to: thu })}`] : []),
    ...(can(fri) ? [`A day off on ${dayWord(fri)}`] : []),
    ...(later && can(next) ? [`${later} first, my posting starts ${formatDayMonth(next)}`] : []),
  ];
}

/**
 * What the guided questions offer: the days that can be set, the minute choices with what free reading allows, and
 * the parts and topics still unread, in the path's order (`topics`; the taster is left out: it is first already).
 */
export function optionsOf(i: { context: WeeksContext; dailyMinutes: DailyMinutes; freeMinutesPerDay: number; firstMock: string | null; topics: readonly PathTopic[]; tasterSlug: string | null }): WeeksOptions {
  const c = i.context;
  const unread = i.topics.filter((t) => t.unread && t.slug !== i.tasterSlug);
  const parts = new Map<string, number>();
  for (const t of unread) if (t.part !== null) parts.set(t.part, (parts.get(t.part) ?? 0) + 1);
  return {
    today: c.today,
    ...windowOf(c),
    exam: c.exam,
    firstMock: i.firstMock,
    dailyMinutes: i.dailyMinutes,
    minutes: WEEK_MINUTES.map((minutes) => ({ minutes, allowed: c.limit === null || minutes <= c.limit })),
    note: minutesNote(c.limit, i.freeMinutesPerDay),
    parts: [...parts].map(([title, n]) => ({ title, unread: n })),
    topics: unread.slice(0, TOPICS_LISTED).map((t) => ({ slug: t.slug, title: t.title, part: t.part })),
    examples: examplesOf({ today: c.today, ...windowOf(c) }, [...parts.keys()].map((title) => ({ title }))),
  };
}
