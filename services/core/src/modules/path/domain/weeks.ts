import { addDays, WEEKS_AHEAD_DAYS, type WeeksFirst, type WeeksRun, type WeeksSettings, type WeeksSettingsBody } from '@skillrx/contracts';
import type { FirstChoice } from './first';

/**
 * "Your weeks" (Plan with Rx, ADR-0018), pure: the days a doctor set to their own minutes and what they asked to read
 * first, as they are kept, changed and handed to the planner. Rules: docs/domains/path.md, "Your weeks".
 *
 * Today and the days gone by are the server's: a write speaks only of the days from tomorrow on, so a day is always
 * judged by the minutes Today laid on it.
 */

/** A day set to its own minutes (0: a day off), by the doctor's reading date. */
export interface SetDay {
  date: string;
  minutes: number;
}
/** What the doctor asked to read first from a reading date on; null: they cleared it. */
export interface FirstEntry {
  from: string;
  first: WeeksFirst | null;
}
/** The daily time as it was on the days before `until`. */
export interface DailyWas {
  until: string;
  minutes: number;
}

/** The settings as they are kept (`path.plan_settings`). */
export interface StoredWeeks {
  /** In date order, one entry a date; days gone by are kept. */
  days: SetDay[];
  /** Oldest first. The last one is the doctor's choice now. */
  firsts: FirstEntry[];
  /** Oldest first. */
  dailyHistory: DailyWas[];
  /** The settings before the doctor's last write. */
  previous: WeeksSettings | null;
  version: number;
}
export const NO_WEEKS: StoredWeeks = { days: [], firsts: [], dailyHistory: [], previous: null, version: 0 };

/** What a reading or a write knows of the doctor's plan. */
export interface WeeksContext {
  /** The doctor's reading day today. */
  today: string;
  exam: string;
  dailyMinutes: number;
  /** The most minutes a day may hold for this doctor (free reading); null: no limit. */
  limit: number | null;
}

/** Days gone by are kept this long: longer than the streak looks back, and a plan older than this is judged without them. */
const KEEP_DAYS = 366;
/** The most choices of what is first, and changes of the daily time, that are kept (the oldest go first). */
const KEPT_ENTRIES = 120;

/** The most a doctor on free reading may raise a day to: their daily time, or the free reading time when that is longer. */
export const freeLimit = (freeMinutesPerDay: number, dailyMinutes: number): number => Math.max(freeMinutesPerDay, dailyMinutes);

/** The first and the last day that can be set: from tomorrow, `WEEKS_AHEAD_DAYS` ahead at most, never past the exam. */
export function windowOf(c: Pick<WeeksContext, 'today' | 'exam'>): { from: string; to: string } {
  const far = addDays(c.today, WEEKS_AHEAD_DAYS);
  return { from: addDays(c.today, 1), to: far < c.exam ? far : c.exam };
}

/** Days in date order as runs of the same minutes on days that follow one another. */
export function runsOf(days: readonly SetDay[]): WeeksRun[] {
  const runs: WeeksRun[] = [];
  for (const d of days) {
    const last = runs.at(-1);
    if (last && last.minutes === d.minutes && addDays(last.to, 1) === d.date) last.to = d.date;
    else runs.push({ from: d.date, to: d.date, minutes: d.minutes as WeeksRun['minutes'] });
  }
  return runs;
}

export const firstNow = (s: StoredWeeks): WeeksFirst | null => s.firsts.at(-1)?.first ?? null;

export const sameFirst = (a: WeeksFirst | null, b: WeeksFirst | null): boolean =>
  a === null || b === null ? a === b : a.kind === 'topic' ? b.kind === 'topic' && a.slug === b.slug : b.kind === 'part' && a.title === b.title;

/** The days of the settings that are still the doctor's to change, and differ from an ordinary day. */
type Days = Pick<WeeksContext, 'today' | 'exam' | 'dailyMinutes'>;
const ahead = (s: StoredWeeks, c: Days): SetDay[] => s.days.filter((d) => d.date > c.today && d.date <= c.exam && d.minutes !== c.dailyMinutes);

/** The settings as the doctor's app is given them: the set days from tomorrow on, and what is first now. */
export const settingsOf = (s: StoredWeeks, c: Days): WeeksSettings => ({ days: runsOf(ahead(s, c)), first: firstNow(s) });

export const sameSettings = (a: WeeksSettings, b: WeeksSettings): boolean =>
  sameFirst(a.first, b.first) && a.days.length === b.days.length && a.days.every((r, n) => r.from === b.days[n]!.from && r.to === b.days[n]!.to && r.minutes === b.days[n]!.minutes);

/** How far back a body's dates are looked at (they change nothing; they are only named as skipped). */
const LOOK_BACK_DAYS = 31;

/** A body's days from `first` on, one entry a date, or the first date it says twice. */
function expand(days: WeeksSettingsBody['days'], first: string, last: string): { ok: true; days: Map<string, number> } | { ok: false; twice: string } {
  const out = new Map<string, number>();
  for (const e of days) {
    const [from, to] = 'date' in e ? [e.date, e.date] : [e.from, e.to];
    for (let d = from < first ? first : from; d <= to; d = addDays(d, 1)) {
      if (out.has(d)) return { ok: false, twice: d };
      out.set(d, e.minutes);
      // One date past the last day anyone can set is enough: the window refuses it, however far the range runs.
      if (d > last) break;
    }
  }
  return { ok: true, days: out };
}

export type DaysRefusal = { code: 'VALIDATION_FAILED' | 'NEEDS_SUBSCRIPTION'; message: string };

/**
 * The kept days after a write. The body says every set day from tomorrow on: a date it leaves out is cleared, a date
 * on or before today is left as it is kept (`skipped`), and a day set to the daily time is an ordinary day and is not
 * kept. A doctor with a limit may not raise a day above it; a day already kept above it may stay (it is laid at the
 * limit while the limit holds).
 */
export function daysAfter(s: StoredWeeks, body: WeeksSettingsBody['days'], c: WeeksContext): { ok: true; days: SetDay[]; skipped: string[] } | { ok: false; refusal: DaysRefusal } {
  const { to } = windowOf(c);
  const said = expand(body, addDays(c.today, -LOOK_BACK_DAYS), to);
  if (!said.ok) return { ok: false, refusal: { code: 'VALIDATION_FAILED', message: `days: ${said.twice} is said twice` } };
  const kept = new Map(s.days.map((d) => [d.date, d.minutes] as const));
  const skipped: string[] = [];
  const next: SetDay[] = s.days.filter((d) => d.date <= c.today && d.date >= addDays(c.today, -KEEP_DAYS));
  for (const [date, minutes] of [...said.days].sort(([a], [b]) => a.localeCompare(b))) {
    if (date <= c.today) {
      skipped.push(date);
      continue;
    }
    if (date > to) return { ok: false, refusal: { code: 'VALIDATION_FAILED', message: `days: ${date} is after ${to}, the last day that can be set` } };
    if (c.limit !== null && minutes > c.limit && kept.get(date) !== minutes)
      return { ok: false, refusal: { code: 'NEEDS_SUBSCRIPTION', message: `A day longer than ${c.limit} min needs a subscription.` } };
    if (minutes !== c.dailyMinutes) next.push({ date, minutes });
  }
  return { ok: true, days: next, skipped };
}

/**
 * The choices of what is first after a write that says `first`: unchanged when it is the choice already; else the
 * new choice counts from tomorrow (what is laid on today keeps its place), replacing one made earlier today.
 */
export function firstsAfter(s: StoredWeeks, first: WeeksFirst | null, today: string): FirstEntry[] {
  if (sameFirst(firstNow(s), first)) return s.firsts;
  const tomorrow = addDays(today, 1);
  const before = s.firsts.filter((f) => f.from < tomorrow);
  const next = sameFirst(before.at(-1)?.first ?? null, first) ? before : [...before, { from: tomorrow, first }];
  return next.slice(-KEPT_ENTRIES);
}

/** The settings with the daily time recorded as it was on the days before `until` (a change of the daily time). */
export function withDailyWas(s: StoredWeeks, until: string, minutes: number): StoredWeeks {
  // A second change on the same day: the days before it are already recorded.
  if (s.dailyHistory.at(-1)?.until === until) return s;
  return { ...s, dailyHistory: [...s.dailyHistory, { until, minutes }].slice(-KEPT_ENTRIES) };
}

/**
 * The settings after a switch of stage or goal on `today`: the set days stay (those after the new exam date go),
 * what was first is dropped from today on, and the version moves so a proposal made before the switch cannot land.
 */
export function afterSwitch(s: StoredWeeks, today: string, exam: string): StoredWeeks {
  const before = s.firsts.filter((f) => f.from < today);
  const firsts = (before.at(-1)?.first ?? null) === null ? before : [...before, { from: today, first: null }];
  return { ...s, days: s.days.filter((d) => d.date <= exam), firsts, previous: null, version: s.version + 1 };
}

/**
 * The minutes of each day for the planner (`PlanInput.set`), from the plan's start on:
 *
 * - a day gone by holds what Today laid on it: its set minutes, else the daily time as it was then;
 * - a day from today on holds its set minutes, never more than the doctor's limit;
 * - nothing after the exam.
 *
 * `pin`: today's minutes when the limit cut today's set minutes. The caller keeps that number for today, so the day
 * stays as it was laid whatever the doctor buys later.
 */
export function minutesByDate(s: StoredWeeks, c: WeeksContext & { start: string }): { set: Map<string, number>; pin: number | null } {
  const set = new Map<string, number>();
  const history = s.dailyHistory.filter((h) => h.until > c.start);
  if (history.length) {
    for (let d = c.start; d < c.today; d = addDays(d, 1)) {
      const was = history.find((h) => h.until > d);
      if (was) set.set(d, was.minutes);
    }
  }
  let pin: number | null = null;
  for (const d of s.days) {
    if (d.date < c.start || d.date > c.exam) continue;
    const cut = d.date >= c.today && c.limit !== null && d.minutes > c.limit;
    if (cut && d.date === c.today) pin = c.limit;
    set.set(d.date, cut ? c.limit! : d.minutes);
  }
  return { set, pin };
}

/** The settings with today kept at `minutes` (see `minutesByDate`). */
export const withToday = (s: StoredWeeks, today: string, minutes: number): StoredWeeks => ({
  ...s,
  days: [...s.days.filter((d) => d.date !== today), { date: today, minutes }].sort((a, b) => a.date.localeCompare(b.date)),
});

/** Whether a day from today to `until` holds other minutes than the daily time: the plan's finish is not the daily time's alone. */
export const setAhead = (s: StoredWeeks, c: Pick<WeeksContext, 'today' | 'dailyMinutes'>, until: string): boolean =>
  s.days.some((d) => d.date >= c.today && d.date <= until && d.minutes !== c.dailyMinutes);

/** What is first today (a choice counts from its date), as its title and its topics; null: nothing, or it left the map. */
export function firstToday(s: StoredWeeks, topics: readonly PathTopic[], today: string): { label: string; kind: WeeksFirst['kind']; slugs: ReadonlySet<string> } | null {
  const inForce = s.firsts.filter((f) => f.from <= today).at(-1)?.first ?? null;
  const standing = inForce && standingOf(inForce, topics);
  return inForce && standing ? { label: standing.label, kind: inForce.kind, slugs: standing.slugs } : null;
}

/** The days set off, gone by or still ahead: the week's rest marks, and the days the streak passes over. */
export const offDates = (s: StoredWeeks): Set<string> => new Set(s.days.filter((d) => d.minutes === 0).map((d) => d.date));

/** A topic of the path as "first" sees it. */
export interface PathTopic {
  slug: string;
  title: string;
  /** The part of the book its chapter sits in. */
  part: string | null;
  unread: boolean;
}

/** What a choice of "first" stands for in the live map: its title, its topics, and how many are unread. Null: it is not in the map. */
export function standingOf(first: WeeksFirst, topics: readonly PathTopic[]): { label: string; slugs: Set<string>; unread: number } | null {
  const chosen = topics.filter((t) => (first.kind === 'topic' ? t.slug === first.slug : t.part === first.title));
  if (!chosen.length) return null;
  return { label: first.kind === 'topic' ? chosen[0]!.title : first.title, slugs: new Set(chosen.map((t) => t.slug)), unread: chosen.filter((t) => t.unread).length };
}

/** The kept choices as the planner takes them (`PlanInput.firsts`). One that is no longer in the map chooses nothing. */
export const choicesOf = (firsts: readonly FirstEntry[], topics: readonly PathTopic[]): FirstChoice[] =>
  firsts.map((f) => ({ from: f.from, slugs: (f.first && standingOf(f.first, topics)?.slugs) || new Set<string>() }));

/** A write as the doctor's app sends it: the whole of the settings from tomorrow on, and the version it was shown. */
export interface WeeksWrite {
  settings: WeeksSettingsBody;
  version: number;
}

export type WriteOutcome =
  | { ok: true; /** What to keep; null when nothing changes. */ write: StoredWeeks | null; kept: StoredWeeks; settings: WeeksSettings; previous: WeeksSettings; skipped: string[] }
  | { ok: false; code: 'PLAN_CHANGED' | 'WEEKS_STALE' | DaysRefusal['code']; message: string };

/**
 * Decides a write against the settings as kept (read under the lock). In order: the version (a write shown an older
 * one is refused, unless it is the write that made this version, sent again); the days (`daysAfter`); what is first,
 * which must be unread and in the live map when it is a new choice. A write that changes nothing keeps nothing.
 */
export function decideWrite(kept: StoredWeeks, w: WeeksWrite, c: WeeksContext, topics: readonly PathTopic[]): WriteOutcome {
  const now = settingsOf(kept, c);
  const first = w.settings.first;
  if (w.version !== kept.version) {
    const days = daysAfter(kept, w.settings.days, { ...c, limit: null });
    const again = w.version === kept.version - 1 && days.ok && sameFirst(first, firstNow(kept)) && sameSettings(settingsOf({ ...kept, days: days.days }, c), now);
    if (again) return { ok: true, write: null, kept, settings: now, previous: kept.previous ?? now, skipped: days.skipped };
    return { ok: false, code: 'PLAN_CHANGED', message: 'Your weeks changed since this was shown.' };
  }
  const days = daysAfter(kept, w.settings.days, c);
  if (!days.ok) return { ok: false, ...days.refusal };
  if (first && !sameFirst(first, firstNow(kept))) {
    const standing = standingOf(first, topics);
    if (!standing) return { ok: false, code: 'WEEKS_STALE', message: 'That is no longer in your textbook.' };
    if (!standing.unread) return { ok: false, code: 'WEEKS_STALE', message: first.kind === 'topic' ? 'You have already read that topic.' : 'You have already read all of that.' };
  }
  const next = { ...kept, days: days.days, firsts: firstsAfter(kept, first, c.today) };
  const settings = settingsOf(next, c);
  if (sameSettings(settings, now)) return { ok: true, write: null, kept, settings: now, previous: now, skipped: days.skipped };
  const write = { ...next, previous: now, version: kept.version + 1 };
  return { ok: true, write, kept: write, settings, previous: now, skipped: days.skipped };
}
