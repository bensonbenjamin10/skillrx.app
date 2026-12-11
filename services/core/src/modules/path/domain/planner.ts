import { daysBetween, type SegmentId } from '@skillrx/contracts';

/**
 * The planner (R1-06), pure. It is deliberately simple, so Rx can explain every number it shows
 * (docs/domains/path.md):
 *
 * 1. Order: the taster first, then the high-yield topics in book order, then the rest in book order.
 * 2. Minutes: each note's minutes at the doctor's depth (the nearest depth the note has when it lacks theirs), times
 *    the doctor's reading pace once they have finished a note at a believable speed.
 * 3. Days: the topics are laid end to end from the day the plan started, a day holding the daily time; a topic
 *    longer than what is left of a day starts the next one. A topic finished before the plan started (an earlier plan,
 *    before a switch of stage or goal, R1-10) stays finished and takes no day: the plan re-starts from the switch.
 * 4. Today: every topic the schedule placed on or before today is today's work. Today offers the first of them not
 *    finished; once something was finished today and none of them is left, today is done and the next is tomorrow's.
 *    With nothing finished today, today stays `ready` with the next topic, even when the doctor is ahead.
 * 5. Pace: on pace when no topic the schedule placed before today is unfinished. `behind` counts those, so the reason
 *    Rx gives ("N topics behind") is always a count of topics Today itself will offer.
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

/** Step 3: the day (from 0, the path's first day) each topic falls on, and how many days one pass takes. */
export function schedule(minutes: readonly number[], daily: number): { days: number[]; passDays: number } {
  const days: number[] = [];
  let day = 0;
  let used = 0;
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
  queue: Array<MapTopic & { minutes: number; noteMinutes: number; day: number; done: boolean }>;
  pace: number | null;
  /** Minutes of one pass at the doctor's depth and pace. */
  passMinutes: number;
  /** What is today: a topic to read, today's topic already finished, nothing published, or every topic finished. */
  status: 'ready' | 'doneToday' | 'noTopics' | 'pathDone';
  /** The topic for today (`ready`) or tomorrow (`doneToday`). */
  current: (MapTopic & { minutes: number; noteMinutes: number }) | null;
  /** Null on the path's first day. */
  onPace: boolean | null;
  /** Unfinished topics the schedule placed before today: the gap Today asks the doctor to close. */
  behind: number;
  /** Topics still due today or earlier, unfinished (today's work left, including any gap). */
  dueLeft: number;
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
}

export function plan(i: PlanInput): Plan {
  const ordered = orderTopics(i.topics, i.tasterSlug);
  const bySlug = new Map(ordered.map((t) => [t.slug, t] as const));
  const pace = paceOf(i.finished, bySlug, i.segment);
  const done = new Set(i.finished.map((f) => f.slug));
  const before = new Set(i.finished.filter((f) => f.date < i.start).map((f) => f.slug));
  const timed = ordered.map((t) => ({ ...t, noteMinutes: noteMinutes(t, i.segment), minutes: personalMinutes(noteMinutes(t, i.segment), pace) }));
  const laid = timed.filter((t) => !before.has(t.slug));
  const { days } = schedule(laid.map((t) => t.minutes), i.dailyMinutes);
  const dayOf = new Map(laid.map((t, n) => [t.slug, days[n]!] as const));
  // A topic finished on an earlier plan has no day on this one (-1: before the plan's first day).
  const queue = timed.map((t) => ({ ...t, day: dayOf.get(t.slug) ?? -1, done: done.has(t.slug) }));
  const elapsed = Math.max(0, daysBetween(i.start, i.today));
  const behind = queue.filter((t) => !t.done && t.day < elapsed).length;
  const dueLeft = queue.filter((t) => !t.done && t.day <= elapsed).length;
  const finishedCount = queue.filter((t) => t.done).length;
  const next = queue.find((t) => !t.done) ?? null;
  const finishedToday = i.finished.some((f) => f.date === i.today && bySlug.has(f.slug));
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
    finishedCount,
  };
}
