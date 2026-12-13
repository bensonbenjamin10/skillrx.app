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
  /**
   * A day longer than the daily time, once Today has laid it: its minutes are then the day's for good, whatever the
   * doctor buys or lets lapse later. A longer day gone by without it was laid on no screen, and is judged as an
   * ordinary day (`minutesByDate`).
   */
  laid?: true;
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
  /** In date order, one entry a date; days gone by are kept (see `daysAfter` for how long). */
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
  /** The first day of the plan in force. */
  start: string;
  exam: string;
  dailyMinutes: number;
  /** The most minutes a day may hold for this doctor (free reading); null: no limit. */
  limit: number | null;
}

/**
 * Days gone by are kept from the start of the plan in force (it judges every day since then by them), and for this
 * long at least (the streak looks back over days off).
 */
const KEEP_DAYS = 366;

/** The most a doctor on free reading may raise a day to: their daily time, or the free reading time when that is longer. */
export const freeLimit = (freeMinutesPerDay: number, dailyMinutes: number): number => Math.max(freeMinutesPerDay, dailyMinutes);

/** A doctor's free reading limit, as the words of "Your weeks" need it; null: no limit holds (or billing was not asked). */
export interface FreeLimit {
  limit: number;
  freeMinutesPerDay: number;
}
export const freeOf = (c: { limit: number | null; freeMinutesPerDay: number }): FreeLimit | null => (c.limit === null ? null : { limit: c.limit, freeMinutesPerDay: c.freeMinutesPerDay });

/**
 * The minutes a set day is laid at: its own, or the doctor's limit while it is longer than that and not laid yet
 * (a day set on a subscription that then ended). Such a day is **cut**: by its state, not its history.
 */
export const laidMinutes = (d: SetDay, limit: number | null): number => (!d.laid && limit !== null && d.minutes > limit ? limit : d.minutes);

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

/** The minutes a date held in the settings before the doctor's last write (what an Undo puts back); 0 when it was not set. */
const heldBefore = (s: StoredWeeks, date: string): number => s.previous?.days.find((r) => r.from <= date && date <= r.to)?.minutes ?? 0;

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

/**
 * The days a body says that can still be set (tomorrow to the last day of the window), a date each, in date order;
 * `twice`: the first date it says twice. What a preview reads a proposal by.
 */
export function saidAhead(days: WeeksSettingsBody['days'], c: Pick<WeeksContext, 'today' | 'exam'>): { ok: true; days: Map<string, number> } | { ok: false; twice: string } {
  const { from, to } = windowOf(c);
  const said = expand(days, from, to);
  if (!said.ok) return said;
  return { ok: true, days: new Map([...said.days].filter(([date]) => date <= to).sort(([a], [b]) => a.localeCompare(b))) };
}

/**
 * Whether free reading refuses these minutes on a date: above the limit, and above what the day holds now and what
 * it held before the doctor's last write (a kept longer day may stay or come down, and an Undo may put one back).
 */
export const overLimit = (s: StoredWeeks, date: string, minutes: number, limit: number | null): boolean =>
  limit !== null && minutes > limit && minutes > Math.max(s.days.find((d) => d.date === date)?.minutes ?? 0, heldBefore(s, date));

export type DaysRefusal = { code: 'VALIDATION_FAILED' | 'NEEDS_SUBSCRIPTION'; message: string };

/**
 * The kept days after a write. The body says every set day from tomorrow on: a date it leaves out is cleared, a date
 * on or before today is left as it is kept (`skipped`), and a day set to the daily time is an ordinary day and is not
 * kept. A doctor with a limit may not raise a day above it; a day kept above it may stay or come down (it is laid at
 * the limit while the limit holds), and so may one the last write took away (an Undo puts it back).
 *
 * Days gone by stay from the plan's start on, and a year at least: dropping one would judge that day again.
 */
export function daysAfter(s: StoredWeeks, body: WeeksSettingsBody['days'], c: WeeksContext): { ok: true; days: SetDay[]; skipped: string[] } | { ok: false; refusal: DaysRefusal } {
  const { to } = windowOf(c);
  const said = expand(body, addDays(c.today, -LOOK_BACK_DAYS), to);
  if (!said.ok) return { ok: false, refusal: { code: 'VALIDATION_FAILED', message: `days: ${said.twice} is said twice` } };
  const skipped: string[] = [];
  const yearAgo = addDays(c.today, -KEEP_DAYS);
  const since = c.start < yearAgo ? c.start : yearAgo;
  const next: SetDay[] = s.days.filter((d) => d.date <= c.today && d.date >= since);
  for (const [date, minutes] of [...said.days].sort(([a], [b]) => a.localeCompare(b))) {
    if (date <= c.today) {
      skipped.push(date);
      continue;
    }
    if (date > to) return { ok: false, refusal: { code: 'VALIDATION_FAILED', message: `days: ${date} is after ${to}, the last day that can be set` } };
    if (overLimit(s, date, minutes, c.limit))
      return { ok: false, refusal: { code: 'NEEDS_SUBSCRIPTION', message: `A day longer than ${c.limit} min needs a subscription.` } };
    if (minutes !== c.dailyMinutes) next.push({ date, minutes });
  }
  return { ok: true, days: next, skipped };
}

/**
 * The choices of what is first after a write that says `first`: unchanged when it is the choice already; else the
 * new choice counts from tomorrow (what is laid on today keeps its place), replacing one made earlier today.
 * Choices that ended before the plan in force began go: no day of it reads them. (One entry a day at most.)
 */
export function firstsAfter(s: StoredWeeks, first: WeeksFirst | null, today: string, start: string): FirstEntry[] {
  if (sameFirst(firstNow(s), first)) return s.firsts;
  const tomorrow = addDays(today, 1);
  const before = s.firsts.filter((f) => f.from < tomorrow);
  const next = sameFirst(before.at(-1)?.first ?? null, first) ? before : [...before, { from: tomorrow, first }];
  // The choice in force on the plan's first day is the last one made on or before it.
  let inForceAtStart = 0;
  next.forEach((f, n) => (inForceAtStart = f.from <= start ? n : inForceAtStart));
  return next.slice(inForceAtStart);
}

/** The settings with the daily time recorded as it was on the days before `until` (a change of the daily time). */
export function withDailyWas(s: StoredWeeks, until: string, minutes: number): StoredWeeks {
  // A second change on the same day: the days before it are already recorded.
  if (s.dailyHistory.at(-1)?.until === until) return s;
  return { ...s, dailyHistory: [...s.dailyHistory, { until, minutes }] };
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
 * - a day gone by holds what Today laid on it: its set minutes, else the daily time as it was then. A day set
 *   longer than the daily time counts only once it was laid (`SetDay.laid`): one that no screen laid asked the
 *   doctor for no more than an ordinary day, whatever they were entitled to then;
 * - a day from today on holds its set minutes, never more than the doctor's limit (a laid today keeps its minutes);
 * - nothing after the exam.
 *
 * `pin`: today's minutes when today is set longer than the daily time and is not laid yet. The caller keeps that
 * number as today's (`withToday`), so the day stays as it was laid whatever the doctor buys or lets lapse later.
 */
export function minutesByDate(s: StoredWeeks, c: WeeksContext): { set: Map<string, number>; pin: number | null } {
  const set = new Map<string, number>();
  const history = s.dailyHistory.filter((h) => h.until > c.start);
  const dailyOn = (date: string): number => history.find((h) => h.until > date)?.minutes ?? c.dailyMinutes;
  if (history.length) {
    for (let d = c.start; d < c.today; d = addDays(d, 1)) {
      const was = history.find((h) => h.until > d);
      if (was) set.set(d, was.minutes);
    }
  }
  let pin: number | null = null;
  for (const d of s.days) {
    if (d.date < c.start || d.date > c.exam) continue;
    if (d.date < c.today) {
      if (d.laid || d.minutes <= dailyOn(d.date)) set.set(d.date, d.minutes);
      continue;
    }
    const minutes = laidMinutes(d, c.limit);
    if (d.date === c.today && !d.laid && d.minutes > c.dailyMinutes) pin = minutes;
    set.set(d.date, minutes);
  }
  return { set, pin };
}

/** The settings with today laid at `minutes` (see `minutesByDate`). */
export const withToday = (s: StoredWeeks, today: string, minutes: number): StoredWeeks => ({
  ...s,
  days: [...s.days.filter((d) => d.date !== today), { date: today, minutes, laid: true as const }].sort((a, b) => a.date.localeCompare(b.date)),
});

/**
 * Whether a day from today to `until` is laid at other minutes than the daily time: the plan's finish is not the
 * daily time's alone. A day cut to the daily time is an ordinary day here.
 */
export const setAhead = (s: StoredWeeks, c: Pick<WeeksContext, 'today' | 'dailyMinutes' | 'limit'>, until: string): boolean =>
  s.days.some((d) => d.date >= c.today && d.date <= until && laidMinutes(d, c.limit) !== c.dailyMinutes);

/**
 * The set days a Clear leaves: those cut to the daily time. The Path's sentence does not count them, so its Clear
 * does not take them; subscribing again brings them back, and the row's own Clear in Me takes one away.
 */
export const daysClearLeaves = (s: StoredWeeks, c: WeeksContext): WeeksRun[] =>
  // A day ahead never holds the daily time as set (`ahead`), so one laid at the daily time is a cut one.
  runsOf(ahead(s, c).filter((d) => laidMinutes(d, c.limit) === c.dailyMinutes));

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
 * which must be unread and in the live map when it is a new choice (not when it is the choice the last write took
 * away: an Undo puts it back as it was). A write that changes nothing keeps nothing.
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
  const undone = kept.previous !== null && sameFirst(first, kept.previous.first);
  if (first && !sameFirst(first, firstNow(kept)) && !undone) {
    const standing = standingOf(first, topics);
    if (!standing) return { ok: false, code: 'WEEKS_STALE', message: 'That is no longer in your textbook.' };
    if (!standing.unread) return { ok: false, code: 'WEEKS_STALE', message: first.kind === 'topic' ? 'You have already read that topic.' : 'You have already read all of that.' };
  }
  const next = { ...kept, days: days.days, firsts: firstsAfter(kept, first, c.today, c.start), dailyHistory: kept.dailyHistory.filter((h) => h.until > c.start) };
  const settings = settingsOf(next, c);
  if (sameSettings(settings, now)) return { ok: true, write: null, kept, settings: now, previous: now, skipped: days.skipped };
  const write = { ...next, previous: now, version: kept.version + 1 };
  return { ok: true, write, kept: write, settings, previous: now, skipped: days.skipped };
}
