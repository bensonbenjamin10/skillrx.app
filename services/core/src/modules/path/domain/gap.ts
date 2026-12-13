/**
 * The planner's step 5 (docs/domains/path.md): how far behind the plan a doctor is, judged one day at a time as each
 * day stood, so that a doctor who does what Today asks every day is never behind. Pure.
 */

/** A topic of the plan as the days gone by saw it. */
export interface Followed {
  noteMinutes: number;
  /** The day (from 0, the plan's first day) its note was first published; before the plan: any negative number. */
  liveDay: number;
  /** The day the doctor finished it; null while unread. */
  readDay: number | null;
}

/** A note counts for the whole days it takes: one longer than the daily time is asked a day's time at a time. */
export const wholeDays = (minutes: number, daily: number): number => (minutes <= daily ? minutes : Math.ceil(minutes / daily) * daily);

/**
 * What finishing a note takes off the gap: the whole days it weighs, less what its days in hand kept aside (those are
 * asked now), and never less than the day it was finished on asked of it (its reading time may have changed since).
 */
export const readCounts = (minutes: number, daily: number, kept: number): number => Math.max(wholeDays(minutes, daily) - kept, Math.min(daily, minutes));

/** How many of the leading topics a gap of minutes holds in full. */
export function topicsIn(gap: number, minutes: Iterable<number>): number {
  let n = 0;
  for (const m of minutes) {
    gap -= m;
    if (gap < 0) break;
    n += 1;
  }
  return n;
}

/** In the plan's order, the topics published by the day `publishedBy` and not read before the day `from`. */
function* unreadOn<T extends Followed>(topics: readonly T[], publishedBy: number, from: number): Generator<T> {
  for (const t of topics) if ((t.readDay === null || t.readDay >= from) && t.liveDay <= publishedBy) yield t;
}

interface Ask<T> {
  /** The minutes one day holds, by the plan's rule: topics end to end, the first always starts. */
  minutes: number;
  /** The topic the day starts with, when it is longer than the daily time. */
  long: T | null;
}

/**
 * What one day asks of `unread`. `owed`: minutes the days before asked and the doctor has not read; the leading topics
 * they hold in full are passed over, so the day asks what comes after them, as a plan laid on the first day would.
 */
function dayAsks<T>(unread: Iterable<T>, daily: number, owed: number, minutes: (t: T) => number): Ask<T> {
  let used = 0;
  let long: T | null = null;
  let passing = owed > 0;
  for (const t of unread) {
    const m = minutes(t);
    if (passing && owed >= wholeDays(m, daily)) {
      owed -= wholeDays(m, daily);
      continue;
    }
    passing = false;
    if (used > 0 && used + m > daily) break;
    if (used === 0 && m > daily) long = t;
    used += m;
    if (used >= daily) break;
  }
  return { minutes: Math.min(daily, used), long };
}

export interface Gap<T> {
  /** Minutes asked by the days gone by and not read; negative: minutes read ahead, still banked. */
  gap: number;
  /** How many topics the gap held at the end of each day gone by. */
  behindAt: number[];
  /** A long note in hand: minutes its days have asked so far that are not in the gap yet. */
  inHand: ReadonlyMap<T, number>;
}

/**
 * The gap after each day gone by. `topics` are the plan's, in its order; `minutesOn(t, day)` is a note's reading time
 * for the doctor as it was that day.
 *
 * - A day asks what Today would have laid on it: the day's time from the notes unread that morning, after the ones
 *   the days before already asked. A note published that very day may or may not have been seen (it depends on the
 *   hour), so the day asks the lesser of the two plans, with it and without.
 * - What the doctor read that day comes off.
 * - Reading more than a day asked is banked (a negative gap). A banked day is a whole day: while a day's time is
 *   banked, the day that follows is paid from it and asks nothing, so reading four days ahead buys four days.
 * - A note longer than the daily time takes days: while it leads the plan it is in hand, and what its days ask is
 *   kept aside. On the last of the days it takes, all of it is asked; finishing it counts for all of them.
 * - The gap never exceeds what was there to read.
 */
export function gapOf<T extends Followed>(topics: readonly T[], days: number, daily: number, minutesOn: (t: T, day: number) => number): Gap<T> {
  let gap = 0;
  const behindAt: number[] = [];
  const led = new Map<T, number>();
  const inHand = new Map<T, number>();
  for (let d = 0; d < days; d += 1) {
    const at = (t: T): number => minutesOn(t, d);
    const weight = (t: T): number => wholeDays(at(t), daily);
    // What the doctor read. A long note's days kept aside are asked now, against the whole of it.
    let read = 0;
    for (const t of topics) {
      if (t.readDay !== d) continue;
      read += readCounts(at(t), daily, inHand.get(t) ?? 0);
      inHand.delete(t);
    }
    if (-gap >= daily) {
      gap += daily - read;
    } else {
      const seen = dayAsks(unreadOn(topics, d, d), daily, gap, at);
      const unseen = dayAsks(unreadOn(topics, d - 1, d), daily, gap, at);
      const long = seen.long === unseen.long && seen.long?.readDay !== d ? seen.long : null;
      let asked: number;
      if (long) {
        // A long note led the day whichever way: in hand until the last of the days it takes, then asked in full.
        const ledFor = (led.get(long) ?? 0) + 1;
        const kept = inHand.get(long) ?? 0;
        led.set(long, ledFor);
        if (ledFor < weight(long) / daily) {
          asked = 0;
          inHand.set(long, kept + daily);
        } else {
          asked = kept + daily;
          inHand.delete(long);
        }
      } else {
        // The lesser of the two plans. One that starts with a long note the doctor did not finish asks nothing yet.
        const plain = (ask: Ask<T>): number => (ask.long && ask.long.readDay !== d ? 0 : ask.minutes);
        asked = Math.min(plain(seen), plain(unseen));
      }
      const paid = Math.max(0, -gap);
      gap += paid + Math.max(0, asked - paid) - read;
    }
    if (gap <= 0) {
      behindAt.push(0);
      continue;
    }
    const left = [...unreadOn(topics, d, d + 1)].map(weight);
    gap = Math.min(gap, left.reduce((sum, m) => sum + m, 0));
    behindAt.push(topicsIn(gap, left));
  }
  return { gap, behindAt, inHand };
}
