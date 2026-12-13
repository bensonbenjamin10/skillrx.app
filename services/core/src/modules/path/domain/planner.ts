import { addDays, daysBetween, type SegmentId } from '@skillrx/contracts';

/**
 * The planner (R1-06), pure. It is deliberately simple, so Rx can explain every number it shows
 * (docs/domains/path.md):
 *
 * 1. Order: the taster first, then the high-yield topics in book order, then the rest in book order.
 * 2. Minutes: each note's minutes at the doctor's depth (the nearest depth the note has when it lacks theirs), times
 *    the doctor's reading pace once they have finished a note at a believable speed.
 * 3. Days: what is unread is laid end to end from today, a day holding the daily time; a topic longer than what is
 *    left of a day starts the next one, and what the doctor already read today counts against today's time first. So
 *    the plan is a catch-up plan whenever the doctor is behind, and moves in when they read ahead (D-46). A finished
 *    topic sits on the day it was finished; one finished before the plan started (an earlier plan, before a switch of
 *    stage or goal, R1-10) stays finished and takes no day.
 * 4. Today: the unread topics laid on today are today's work. Today offers the first of them; once something was
 *    finished today and none of them is left, today is done and the next is tomorrow's. With nothing finished today,
 *    today stays `ready` with the next topic, even when the doctor is ahead.
 * 5. Pace: the yardstick is the same topics laid once from the plan's first day (each topic's `slot`). On pace when no
 *    unread topic's slot is before today; `behind` counts those. A note published after the day of its slot is never
 *    counted ({@link inTime}): the plan never gave the doctor a day for it.
 */

export interface MapTopic {
  slug: string;
  title: string;
  chapter: { number: number; title: string };
  order: number;
  highYield: boolean;
  segments: ReadonlyArray<{ segment: SegmentId; minutes: number }>;
  sections: string[];
  checks: number;
  /** The date its live note was signed off (UTC's: within hours of the doctor's). Absent: counts as always there. */
  liveOn?: string | null;
}

export interface Finished {
  slug: string;
  /** The doctor's date when they finished it. */
  date: string;
  readingSeconds: number | null;
}

/** When a note lacks the doctor's depth, the nearest one it has. */
const NEAREST: Record<SegmentId, SegmentId[]> = {
  mbbs: ['mbbs', 'pg', 'resident', 'practice'],
  pg: ['pg', 'resident', 'mbbs', 'practice'],
  resident: ['resident', 'practice', 'pg', 'mbbs'],
  practice: ['practice', 'resident', 'pg', 'mbbs'],
};

export function noteMinutes(t: MapTopic, segment: SegmentId): number {
  for (const s of NEAREST[segment]) {
    const m = t.segments.find((x) => x.segment === s)?.minutes;
    if (m) return m;
  }
  return Math.max(1, ...t.segments.map((s) => s.minutes));
}

/** Step 1: the taster, then high-yield in book order, then the rest in book order. */
export function orderTopics(topics: readonly MapTopic[], tasterSlug: string | null): MapTopic[] {
  const book = (a: MapTopic, b: MapTopic) => a.chapter.number - b.chapter.number || a.order - b.order || a.slug.localeCompare(b.slug);
  const taster = topics.filter((t) => t.slug === tasterSlug);
  const rest = topics.filter((t) => t.slug !== tasterSlug);
  return [...taster, ...rest.filter((t) => t.highYield).sort(book), ...rest.filter((t) => !t.highYield).sort(book)];
}

/** A pace believed: a sitting of at least 30% and at most 4 times the note's minutes (else it was read in pieces). */
const PACE_SAMPLE = { min: 0.3, max: 4 } as const;
/** The pace is kept between these, so one slow evening cannot double tomorrow's estimate. */
const PACE_BOUNDS = { min: 0.6, max: 1.6 } as const;

/**
 * Step 2: the doctor's reading pace, their time over the notes' time across the notes they finished in one believable
 * sitting, rounded to 0.05 and bounded. Null until there is one.
 */
export function paceOf(finished: readonly Finished[], bySlug: ReadonlyMap<string, MapTopic>, segment: SegmentId): number | null {
  let spent = 0;
  let planned = 0;
  for (const f of finished) {
    const t = bySlug.get(f.slug);
    if (!t || f.readingSeconds === null) continue;
    const est = noteMinutes(t, segment) * 60;
    const ratio = f.readingSeconds / est;
    if (ratio < PACE_SAMPLE.min || ratio > PACE_SAMPLE.max) continue;
    spent += f.readingSeconds;
    planned += est;
  }
  if (!planned) return null;
  const pace = Math.round((spent / planned) * 20) / 20;
  return Math.min(PACE_BOUNDS.max, Math.max(PACE_BOUNDS.min, pace));
}

export const personalMinutes = (minutes: number, pace: number | null): number => Math.max(1, Math.round(minutes * (pace ?? 1)));

/**
 * Step 3: the day (from 0, the first day laid) each topic falls on, and how many days the pass takes. `spent`: minutes
 * of the first day already used (what the doctor read today); a first day already full is left out, whatever it ran to.
 */
export function schedule(minutes: readonly number[], daily: number, spent = 0): { days: number[]; passDays: number } {
  const days: number[] = [];
  let day = spent >= daily ? 1 : 0;
  let used = spent >= daily ? 0 : spent;
  for (const m of minutes) {
    if (used > 0 && used + m > daily) {
      day += 1;
      used = 0;
    }
    days.push(day);
    used += m;
    if (used >= daily) {
      day += Math.ceil(used / daily);
      used = 0;
    }
  }
  return { days, passDays: day + (used > 0 ? 1 : 0) };
}

export interface Plan {
  /**
   * `day`, from 0 on the plan's first day: for an unread topic the day it is laid on from today, for a finished one the
   * day it was finished (-1: on an earlier plan). `slot`: the day the first-day schedule gave it (-1: finished on an
   * earlier plan), the yardstick for the pace only.
   */
  queue: Array<MapTopic & { minutes: number; noteMinutes: number; day: number; slot: number; done: boolean }>;
  pace: number | null;
  /** Minutes of one pass at the doctor's depth and pace. */
  passMinutes: number;
  /** What is today: a topic to read, today's topic already finished, nothing published, or every topic finished. */
  status: 'ready' | 'doneToday' | 'noTopics' | 'pathDone';
  /** The topic for today (`ready`) or tomorrow (`doneToday`). */
  current: (MapTopic & { minutes: number; noteMinutes: number }) | null;
  /** Null on the path's first day. */
  onPace: boolean | null;
  /** Unread topics whose slot is before today (and were published before it): the gap the catch-up plan closes. */
  behind: number;
  /** Unread topics laid on today: today's work left. */
  dueLeft: number;
  /** The day (from 0 on the plan's first day) the last unread topic ends on. Null with none left. */
  finishDay: number | null;
  finishedCount: number;
}

/**
 * Whether a topic was there to read on the day of its slot: published by that day (the note's date is UTC's, within
 * hours of the doctor's). Only such a topic can be owed: counted behind, or leave a past week marked "Nothing read".
 */
export const inTime = (t: Pick<Plan['queue'][number], 'slot' | 'liveOn'>, start: string): boolean => t.slot >= 0 && (t.liveOn ?? '') <= addDays(start, t.slot);

export interface PlanInput {
  topics: readonly MapTopic[];
  tasterSlug: string | null;
  segment: SegmentId;
  dailyMinutes: number;
  /** The doctor's dates: when their plan started (onboarding finished, or the last switch) and today. */
  start: string;
  today: string;
  finished: readonly Finished[];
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
  // The yardstick: this plan's topics laid once from its first day.
  const onPlan = timed.filter((t) => (read(t.slug) ?? i.start) >= i.start);
  const slots = schedule(onPlan.map((t) => t.minutes), i.dailyMinutes).days;
  const slotOf = new Map(onPlan.map((t, n) => [t.slug, slots[n]!] as const));
  // The plan: what is unread, laid from today after what was read today.
  const unread = timed.filter((t) => read(t.slug) === undefined);
  const spentToday = timed.filter((t) => read(t.slug) === i.today).reduce((sum, t) => sum + t.minutes, 0);
  const ahead = schedule(unread.map((t) => t.minutes), i.dailyMinutes, spentToday);
  const dayOf = new Map(unread.map((t, n) => [t.slug, elapsed + ahead.days[n]!] as const));
  const queue = timed.map((t) => {
    const on = read(t.slug);
    const day = on === undefined ? dayOf.get(t.slug)! : on < i.start ? -1 : Math.min(elapsed, daysBetween(i.start, on));
    return { ...t, day, slot: slotOf.get(t.slug) ?? -1, done: on !== undefined };
  });
  const behind = queue.filter((t) => !t.done && t.slot < elapsed && inTime(t, i.start)).length;
  const dueLeft = queue.filter((t) => !t.done && t.day <= elapsed).length;
  const finishedCount = queue.filter((t) => t.done).length;
  const next = queue.find((t) => !t.done) ?? null;
  const finishedToday = [...finishedOn.values()].includes(i.today);
  const status = !queue.length ? 'noTopics' : !next ? 'pathDone' : finishedToday && dueLeft === 0 ? 'doneToday' : 'ready';
  return {
    queue,
    pace,
    passMinutes: queue.reduce((s, t) => s + t.minutes, 0),
    status,
    current: next,
    onPace: elapsed === 0 || !queue.length ? null : behind === 0,
    behind,
    dueLeft,
    finishDay: unread.length ? elapsed + ahead.passDays - 1 : null,
    finishedCount,
  };
}
