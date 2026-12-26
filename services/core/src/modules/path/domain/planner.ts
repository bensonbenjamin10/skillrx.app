import { addDays, daysBetween, type SegmentId } from '@skillrx/contracts';
import { orderWith, type FirstChoice } from './first';
import { minutesOfDay, replay, weight, type DayMinutes } from './gap';
import { inOrder } from './plan-map';

/**
 * The planner (R1-06), pure. It is deliberately simple, so Rx can explain every number it shows
 * (docs/domains/path.md):
 *
 * 1. Order: the taster first, then the high-yield topics in book order, then the rest in book order (a subject's
 *    second book follows its first in each: ADR-0040).
 * 2. Minutes: each note's minutes at the doctor's depth (the nearest depth the note has when it lacks theirs), times
 *    the doctor's reading pace once they have finished a note at a believable speed.
 * 3. Days: what is unread is laid end to end from today, a day holding the daily time (or the minutes the doctor set
 *    for that day: shorter, longer, or none on a day off); a topic longer than what is left of a day starts the next
 *    one, and what the doctor already read today counts against today's time first. So
 *    the plan is a catch-up plan whenever the doctor is behind, and moves in when they read ahead (D-46). A finished
 *    topic sits on the day it was finished; one finished before the plan started (an earlier plan, before a switch of
 *    stage or goal, R1-10) stays finished and takes no day.
 * 4. Today: the unread topics laid on today are today's work. Today offers the first of them; once something was
 *    finished today and none of them is left, today is done and the next is tomorrow's. With nothing finished today,
 *    today stays `ready` with the next topic, even when the doctor is ahead.
 * 5. Pace: the days gone by are replayed (`replay`, gap.ts). Each day is judged by the plans Today showed on it (as
 *    it began, after each read, at each publication): topics none of them saw finished are added to the count, and
 *    reading beyond a day's time comes off it (or is banked). `behind` is that count of topics; on pace when none.
 *    So a doctor who does what Today asks every day is never behind, however the notes arrive and whatever their
 *    reading speed does; one who misses days is behind by the topics those days asked.
 */

export interface MapTopic {
  slug: string;
  title: string;
  chapter: { number: number; title: string; /** Its book's place among the subject's books; absent: the first. */ bookAt?: number };
  order: number;
  highYield: boolean;
  segments: ReadonlyArray<{ segment: SegmentId; minutes: number }>;
  sections: string[];
  checks: number;
  /** The doctor's date its note was first published (a revision does not move it). Absent: it was always there. */
  liveOn?: string | null;
  /** The same moment as an instant (epoch milliseconds), when known. */
  liveAt?: number | null;
}

export interface Finished {
  slug: string;
  /** The doctor's date when they finished it. */
  date: string;
  /** The same moment as an instant (epoch milliseconds), when known: the order of a day's reading. */
  at?: number | null;
  readingSeconds: number | null;
}

/** When a note lacks the doctor's depth, the nearest one it has. */
const NEAREST: Record<SegmentId, SegmentId[]> = {
  mbbs: ['mbbs', 'pg', 'resident', 'practice'],
  pg: ['pg', 'resident', 'mbbs', 'practice'],
  resident: ['resident', 'practice', 'pg', 'mbbs'],
  practice: ['practice', 'resident', 'pg', 'mbbs'],
};

export function noteMinutes(t: Pick<MapTopic, 'segments'>, segment: SegmentId): number {
  for (const s of NEAREST[segment]) {
    const m = t.segments.find((x) => x.segment === s)?.minutes;
    if (m) return m;
  }
  return Math.max(1, ...t.segments.map((s) => s.minutes));
}

/** Step 1: the taster, then high-yield in book order, then the rest in book order. */
export function orderTopics(topics: readonly MapTopic[], tasterSlug: string | null): MapTopic[] {
  const book = (a: MapTopic, b: MapTopic) => inOrder(a.chapter, b.chapter) || a.order - b.order || a.slug.localeCompare(b.slug);
  const taster = topics.filter((t) => t.slug === tasterSlug);
  const rest = topics.filter((t) => t.slug !== tasterSlug);
  return [...taster, ...rest.filter((t) => t.highYield).sort(book), ...rest.filter((t) => !t.highYield).sort(book)];
}

/** A pace believed: a sitting of at least 30% and at most 4 times the note's minutes (else it was read in pieces). */
const PACE_SAMPLE = { min: 0.3, max: 4 } as const;
/** The pace is kept between these, so one slow evening cannot double tomorrow's estimate. */
const PACE_BOUNDS = { min: 0.6, max: 1.6 } as const;

/** The pace from the time spent over the notes' time: rounded to 0.05 and bounded. Null with nothing to go on. */
const paceFrom = (spent: number, planned: number): number | null => (planned ? Math.min(PACE_BOUNDS.max, Math.max(PACE_BOUNDS.min, Math.round((spent / planned) * 20) / 20)) : null);

/** The finishes a pace can be read from: one believable sitting each, with the note's own time. */
function sittings(finished: readonly Finished[], bySlug: ReadonlyMap<string, MapTopic>, segment: SegmentId): Array<{ date: string; at: number | null; spent: number; planned: number }> {
  return finished.flatMap((f) => {
    const t = bySlug.get(f.slug);
    if (!t || f.readingSeconds === null) return [];
    const planned = noteMinutes(t, segment) * 60;
    const ratio = f.readingSeconds / planned;
    return ratio < PACE_SAMPLE.min || ratio > PACE_SAMPLE.max ? [] : [{ date: f.date, at: f.at ?? null, spent: f.readingSeconds, planned }];
  });
}

/**
 * Step 2: the doctor's reading pace, their time over the notes' time across the notes they finished in one believable
 * sitting, rounded to 0.05 and bounded. Null until there is one.
 */
export function paceOf(finished: readonly Finished[], bySlug: ReadonlyMap<string, MapTopic>, segment: SegmentId): number | null {
  const all = sittings(finished, bySlug, segment);
  return paceFrom(all.reduce((s, x) => s + x.spent, 0), all.reduce((s, x) => s + x.planned, 0));
}

export const personalMinutes = (minutes: number, pace: number | null): number => Math.max(1, Math.round(minutes * (pace ?? 1)));

/**
 * Step 3: the day (from 0, the first day laid) each topic falls on, and how many days the pass takes. `daily`: the
 * minutes of each of those days (one number, or the day's own; a day off holds nothing and is passed over). `spent`:
 * minutes of the first day already used (what the doctor read today); a first day already full is left out, whatever
 * it ran to. A topic that fills its day runs on through the days its minutes take, days off not counted.
 */
export function schedule(minutes: readonly number[], daily: DayMinutes, spent = 0): { days: number[]; passDays: number } {
  const cap = minutesOfDay(daily);
  const days: number[] = [];
  let day = spent >= cap(0) ? 1 : 0;
  let used = day ? 0 : spent;
  for (const m of minutes) {
    if (used > 0 && used + m > cap(day)) {
      day += 1;
      used = 0;
    }
    // A day starts on a day with reading time.
    while (used === 0 && cap(day) === 0) day += 1;
    days.push(day);
    used += m;
    if (used >= cap(day)) {
      for (let left = used; left > 0; day += 1) left -= cap(day);
      used = 0;
    }
  }
  return { days, passDays: day + (used > 0 ? 1 : 0) };
}

export interface Plan {
  /**
   * `day`, from 0 on the plan's first day: for an unread topic the day it is laid on from today, for a finished one the
   * day it was finished (-1: on an earlier plan).
   */
  queue: Array<MapTopic & { minutes: number; noteMinutes: number; day: number; done: boolean }>;
  pace: number | null;
  /** Minutes of one pass at the doctor's depth and pace. */
  passMinutes: number;
  /**
   * What is today: a topic to read, today's topic already finished, nothing published, every topic finished, or a day
   * the doctor set off (`dayOff`, which comes before `doneToday`: a day off stays one whatever is read on it).
   */
  status: 'ready' | 'doneToday' | 'noTopics' | 'pathDone' | 'dayOff';
  /**
   * Today's reading time; `set` when it is not the daily time (the doctor set this day); on a day off, `resumes` is
   * the next day with reading time.
   */
  today: { minutes: number; set: boolean; resumes: string | null };
  /** A topic was finished today (on a day off: the doctor read ahead, and the day stays a day off). */
  finishedToday: boolean;
  /** The topic for today (`ready`), tomorrow (`doneToday`) or the day reading resumes (`dayOff`). */
  current: (MapTopic & { minutes: number; noteMinutes: number }) | null;
  /** Null on the path's first day. */
  onPace: boolean | null;
  /** How many topics the days gone by asked for and the doctor has not read. */
  behind: number;
  /** The same count as it stood at the end of each day gone by (index 0: the plan's first day). */
  behindAt: number[];
  /** Unread topics laid on today: today's work left. */
  dueLeft: number;
  /** The day (from 0 on the plan's first day) the last unread topic ends on. Null with none left. */
  finishDay: number | null;
  finishedCount: number;
}

export interface PlanInput {
  topics: readonly MapTopic[];
  tasterSlug: string | null;
  segment: SegmentId;
  dailyMinutes: number;
  /** The doctor's dates: when their plan started (onboarding finished, or the last switch) and today. */
  start: string;
  today: string;
  finished: readonly Finished[];
  /**
   * Plan with Rx. The minutes of particular days, by the doctor's date (0: a day off), days gone by included: each
   * must be what Today laid on that day, so only a day still to come may change. Absent: every day holds the daily time.
   */
  set?: ReadonlyMap<string, number>;
  /** Plan with Rx. What the doctor chose to read first, as it stood from each date on (oldest first). */
  firsts?: readonly FirstChoice[];
}

export function plan(i: PlanInput): Plan {
  const ordered = orderTopics(i.topics, i.tasterSlug);
  const bySlug = new Map(ordered.map((t) => [t.slug, t] as const));
  const pace = paceOf(i.finished, bySlug, i.segment);
  // A finish outside the live map (a withdrawn note) is no topic of this plan.
  const finishedOn = new Map(i.finished.filter((f) => bySlug.has(f.slug)).map((f) => [f.slug, f.date] as const));
  const elapsed = Math.max(0, daysBetween(i.start, i.today));
  const timed = ordered.map((t) => ({ ...t, noteMinutes: noteMinutes(t, i.segment), minutes: personalMinutes(noteMinutes(t, i.segment), pace) }));
  const read = (slug: string): string | undefined => finishedOn.get(slug);
  const dayRead = (on: string): number => Math.min(elapsed, daysBetween(i.start, on));
  // The minutes of day `d` of the plan, and the plan's order on it (the same topics every day).
  // (A set day that is no number of minutes from 0 up is taken as an ordinary day.)
  const setOn = (d: number): number => {
    const m = i.set!.get(addDays(i.start, d));
    return m !== undefined && Number.isFinite(m) && m >= 0 ? m : i.dailyMinutes;
  };
  const cap = i.set?.size ? setOn : (): number => i.dailyMinutes;
  const fromToday = (n: number): number => cap(elapsed + n);
  const orderOn = orderWith(timed, i.tasterSlug, i.firsts ?? [], (d) => addDays(i.start, d));
  const isUnread = (t: { slug: string }): boolean => read(t.slug) === undefined;
  const spentToday = timed.filter((t) => read(t.slug) === i.today).reduce((sum, t) => sum + t.minutes, 0);
  // The plan: what is unread, laid from today after what was read today. On the day the doctor chose something to
  // read first (it counts from tomorrow), what is laid on today keeps its place, as Today showed it.
  const todays = orderOn(elapsed).filter(isUnread);
  const tomorrows = orderOn(elapsed + 1);
  const kept = tomorrows === orderOn(elapsed) ? null : new Set(todays.slice(0, schedule(todays.map((t) => t.minutes), fromToday, spentToday).days.filter((day) => day === 0).length));
  const unread = kept ? [...kept, ...tomorrows.filter((t) => isUnread(t) && !kept.has(t))] : todays;
  const ahead = schedule(unread.map((t) => t.minutes), fromToday, spentToday);
  const dayOf = new Map(unread.map((t, n) => [t.slug, elapsed + ahead.days[n]!] as const));
  // The queue keeps the path's order for what is read, and takes what is unread in the plan's order.
  const inPlanOrder = unread[Symbol.iterator]();
  const queue = timed.map((at) => {
    const t = isUnread(at) ? (inPlanOrder.next().value as (typeof timed)[number]) : at;
    const on = read(t.slug);
    const day = on === undefined ? dayOf.get(t.slug)! : on < i.start ? -1 : dayRead(on);
    return { ...t, day, done: on !== undefined };
  });
  // The doctor's reading speed as it was at a moment of a day gone by.
  const sat = sittings(i.finished, bySlug, i.segment).map((x) => ({ ...x, day: daysBetween(i.start, x.date) }));
  const paceAt = (day: number, at: number): number => {
    const upTo = sat.filter((x) => x.day < day || (x.day === day && (x.at ?? Number.POSITIVE_INFINITY) <= at));
    return paceFrom(upTo.reduce((sum, x) => sum + x.spent, 0), upTo.reduce((sum, x) => sum + x.planned, 0)) ?? 1;
  };
  // This plan's topics (one read on an earlier plan is no part of it), replayed through the days gone by. A note with
  // no publication date, or one that cannot be read, was always there.
  const liveDay = (on: string | null | undefined): number => {
    const day = on ? daysBetween(i.start, on) : -1;
    return Number.isFinite(day) ? day : -1;
  };
  const at = new Map(i.finished.map((f) => [f.slug, f.at ?? null] as const));
  const replayed = queue.filter((t) => t.day >= 0).map((t) => ({ ...t, liveDay: liveDay(t.liveOn), liveAt: t.liveAt ?? null, readDay: t.done ? t.day : null, readAt: t.done ? (at.get(t.slug) ?? null) : null }));
  const minutesOn = (day: number, moment: number) => {
    const speed = paceAt(day, moment);
    return (t: { noteMinutes: number }) => personalMinutes(t.noteMinutes, speed);
  };
  // The plan's first day asks nothing: it began part-way through (onboarding can end at night). The replay starts
  // on the day after, and what was read on the first day is read ahead of it.
  const firstDay = minutesOn(0, Number.POSITIVE_INFINITY);
  const headStart = replayed.filter((t) => t.readDay === 0).reduce((sum, t) => sum + weight(firstDay(t), cap(0) || i.dailyMinutes), 0);
  const later = replayed.filter((t) => t.readDay !== 0).map((t) => ({ ...t, liveDay: Math.max(-1, t.liveDay - 1), readDay: t.readDay === null ? null : t.readDay - 1 }));
  // Each day gone by is judged at its own minutes and in the order the plan had on it.
  const laterBySlug = new Map(later.map((t) => [t.slug, t] as const));
  const orders = new Map<readonly unknown[], typeof later>();
  const laterOn = (day: number): typeof later => {
    const order = orderOn(day + 1);
    if (!orders.has(order)) orders.set(order, order.flatMap((t) => laterBySlug.get(t.slug) ?? []));
    return orders.get(order)!;
  };
  const past = replay(later, elapsed - 1, (day) => cap(day + 1), (day, moment) => minutesOn(day + 1, moment), headStart, i.firsts?.length ? laterOn : undefined, i.dailyMinutes);
  const behindAt = elapsed > 0 ? [0, ...past.behindAt] : [];
  const behind = past.behind;
  const dueLeft = queue.filter((t) => !t.done && t.day <= elapsed).length;
  const finishedCount = queue.filter((t) => t.done).length;
  const next = queue.find((t) => !t.done) ?? null;
  const finishedToday = [...finishedOn.values()].includes(i.today);
  const minutesToday = cap(elapsed);
  const status = !queue.length ? 'noTopics' : !next ? 'pathDone' : minutesToday === 0 ? 'dayOff' : finishedToday && dueLeft === 0 ? 'doneToday' : 'ready';
  let resumes = 1;
  while (minutesToday === 0 && fromToday(resumes) === 0) resumes += 1;
  return {
    queue,
    pace,
    passMinutes: queue.reduce((s, t) => s + t.minutes, 0),
    status,
    today: { minutes: minutesToday, set: minutesToday !== i.dailyMinutes, resumes: minutesToday === 0 ? addDays(i.today, resumes) : null },
    finishedToday,
    current: next,
    onPace: elapsed === 0 || !queue.length ? null : behind === 0,
    behind,
    behindAt,
    dueLeft,
    finishDay: unread.length ? elapsed + ahead.passDays - 1 : null,
    finishedCount,
  };
}
