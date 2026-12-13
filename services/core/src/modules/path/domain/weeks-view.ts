import { formatDayMonth, WEEK_MINUTES, weekday, type DailyMinutes, type WeeksOptions, type WeeksRun, type WeeksSettings, type YourWeeks } from '@skillrx/contracts';
import { firstNow, standingOf, windowOf, type PathTopic, type StoredWeeks, type WeeksContext } from './weeks';

/**
 * "Your weeks" as the doctor reads it, pure: every word the Path, Me and the guided questions show of the settings.
 * One date rule for all of it: weekday, day, month, no year ("Tue 15 Dec").
 */

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;

/** "Tue 15 Dec". */
export const dayWord = (iso: string): string => `${WEEKDAYS[weekday(iso)]} ${formatDayMonth(iso)}`;

/** "Fri 18 Dec", "Tue 15 to Thu 17 Dec", "Wed 30 Dec to Sat 2 Jan". */
export function runWord(r: Pick<WeeksRun, 'from' | 'to'>): string {
  if (r.from === r.to) return dayWord(r.from);
  const sameMonth = r.from.slice(0, 7) === r.to.slice(0, 7);
  return `${sameMonth ? `${WEEKDAYS[weekday(r.from)]} ${Number(r.from.slice(8))}` : dayWord(r.from)} to ${dayWord(r.to)}`;
}

/** A row's value: "Off", "15 min" for one day, "15 min a day" for a run. */
const valueOf = (r: WeeksRun): string => (r.minutes === 0 ? 'Off' : r.from === r.to ? `${r.minutes} min` : `${r.minutes} min a day`);
/** A run inside the Path's sentence: "15 min on Tue 15 to Thu 17 Dec", "off on Fri 18 Dec". */
const phraseOf = (r: WeeksRun): string => `${r.minutes === 0 ? 'off' : `${r.minutes} min`} on ${runWord(r)}`;

/** The Path's sentence holds this many things, then "and N more". */
const LINE_HOLDS = 2;

/**
 * What the Path and Me show (`YourWeeks`): the set days from tomorrow on as rows, and the row for what is first while
 * something unread is left in it. Null when there is neither.
 */
export function yourWeeksOf(settings: WeeksSettings, s: StoredWeeks, topics: readonly PathTopic[], today: string): YourWeeks | null {
  const chosen = firstNow(s);
  const standing = chosen ? standingOf(chosen, topics) : null;
  const from = s.firsts.at(-1)?.from ?? today;
  const first = standing && standing.unread > 0 ? { label: standing.label, from, line: from > today ? `Read first, from ${dayWord(from)}` : 'Read first' } : null;
  if (!settings.days.length && !first) return null;
  const said = [...settings.days.map(phraseOf), ...(first ? [`${first.label} first`] : [])];
  const more = said.length - LINE_HOLDS;
  const line = `Your weeks: ${said.slice(0, LINE_HOLDS).join(', ')}${more > 0 ? ` and ${more} more` : ''}`;
  return { line, rows: settings.days.map((r) => ({ ...r, label: runWord(r), value: valueOf(r) })), first };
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
  };
}
