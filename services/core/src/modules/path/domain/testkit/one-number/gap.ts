/**
 * KEPT COPY, for tests only: the replay as it was before a day could have its own minutes (main at f1c76f6, R1-44).
 * See `./planner.ts` beside it.
 */
/**
 * The planner's step 5 (docs/domains/path.md): how many topics behind the plan a doctor is. Pure.
 *
 * It replays the days gone by. Each day is judged by what Today showed the doctor on that day, with the notes that
 * were published and their reading speed as they were at that moment. So a doctor who does what Today asks every day
 * is never behind, by construction, however the notes arrive; and one who misses days is behind by the topics those
 * days asked.
 */

/** A topic of the plan as the days gone by saw it. Days count from 0, the plan's first day; moments are instants. */
export interface Replayed {
  /** The day its note was first published (before the plan: any negative number), and the moment when known. */
  liveDay: number;
  liveAt: number | null;
  /** The day the doctor finished it and the moment when known; null while unread. */
  readDay: number | null;
  readAt: number | null;
}

/** How many of the leading topics fall on a day by the plan's rule (end to end; the first always starts). */
export function dayHolds(minutes: Iterable<number>, daily: number, spent = 0): number {
  if (spent >= daily) return 0;
  let used = spent;
  let n = 0;
  for (const m of minutes) {
    if (used > 0 && used + m > daily) break;
    n += 1;
    used += m;
    if (used >= daily) break;
  }
  return n;
}

function* minutesOf<T>(topics: readonly T[], from: number, minutes: (t: T) => number): Generator<number> {
  for (let n = from; n < topics.length; n += 1) yield minutes(topics[n]!);
}

/** What a note weighs in plan time: its minutes, or for one longer than the daily time the whole days it takes. */
export const weight = (minutes: number, daily: number): number => (minutes <= daily ? minutes : Math.ceil(minutes / daily) * daily);

/** Where the smallest number is; -1 for none. */
const lightest = (weights: readonly number[]): number => weights.reduce((at, w, n) => (at < 0 || w < weights[at]! ? n : at), -1);

/**
 * The count of topics behind after each day gone by (`behindAt`) and now (`behind`). `topics` are the plan's, in its
 * order; `minutesAt(day, at)` gives each note's reading time for the doctor as it was at that moment of that day
 * (`at` -Infinity: when the day began; Infinity: when it ended). `days`: the days gone by; the next one is today.
 * `ahead`: minutes read ahead before day 0 (the planner passes what was read on the plan's first day, which asks
 * nothing).
 *
 * Two things are kept: `debts`, one entry for each topic the days gone by asked for and the doctor has not made up
 * (the count is its length), and `bank`, minutes read ahead of the plan.
 * - **A day with reading** is judged by the plans Today showed on it: as the day began, after each read and at each
 *   publication, each with the notes published and the reading speed as they then were. If the doctor read all that
 *   any one of them laid on the day, the day is done; otherwise the fewest topics one of them left undone are owed.
 *   So a note published part-way through the day, or a quick read that makes Today offer one more, never adds to a
 *   day the doctor had done.
 * - **A day without reading** owes the topics the plan it began with laid on it, from the notes published before
 *   that day. A plan Today showed later that day counts only for a long note it put in hand.
 * - **Once behind**, a day asks the topics that come after the ones already owed, as a plan laid on the first day
 *   would, and never more than Today itself showed from the first unread topic. Reading a day's time then keeps the
 *   count where it is; each topic read beyond it takes one off.
 * - **Reading ahead** is banked: the minutes of what was read beyond a day's time, and the days saved on a long
 *   note finished sooner than the days it was there to be read. A banked day (the daily time) pays for one whole day
 *   to come, today too, which then asks nothing; less than that pays for the topics a day leaves undone, as far as it
 *   goes; and it pays off what is owed, each owed topic once, the lightest first, at the weight it was owed at.
 * - **A note longer than the daily time** takes days: it is owed once, after the last of the days it takes. While
 *   it leads the plan and is not yet due it is the note in hand, for a doctor who is behind as for one who is not. A
 *   day with nothing finished counts as one of its days only when that note led the plan all day; if another long
 *   note took its place part-way, the doctor may have been on either, and the day asks nothing.
 * - The count never exceeds the notes there to read.
 * - **Today** asks nothing until it is gone by; topics read beyond today's time come off at once.
 */
export function replay<T extends Replayed>(
  topics: readonly T[],
  days: number,
  daily: number,
  minutesAt: (day: number, at: number) => (t: T) => number,
  ahead = 0,
): { behindAt: number[]; behind: number } {
  /** What is owed: one entry a topic, its weight in plan time when it came to be owed. The count is its length. */
  const debts: number[] = [];
  let bank = ahead;
  const behindAt: number[] = [];
  /** For a long note, the days with nothing finished on which it led the plan all day, and at any moment of the day. */
  const led = new Map<T, number>();
  const had = new Map<T, number>();
  const readOn = new Map<number, T[]>();
  for (const t of topics) if (t.readDay !== null && t.readDay >= 0) readOn.set(t.readDay, [...(readOn.get(t.readDay) ?? []), t]);
  /** A moment not known (or not a number) is taken as the end of its day. */
  const known = (at: number | null): number => (at === null || Number.isNaN(at) ? Number.POSITIVE_INFINITY : at);
  const readAt = (t: T): number => known(t.readAt);
  const liveBy = (t: T, d: number, at: number): boolean => t.liveDay < d || (t.liveDay === d && known(t.liveAt) <= at);
  /** The notes unread at the end of day `d` that were published by the moment `at` of it. */
  const unreadAt = (d: number, at: number): T[] => topics.filter((t) => (t.readDay === null || t.readDay > d) && liveBy(t, d, at));
  /** The moments of day `d` at which what Today showed changed: `from`, then each later publication and each of `also`. */
  const moments = (d: number, from: number, also: number[] = []): number[] =>
    [from, ...new Set([...topics.filter((t) => t.liveDay === d).map((t) => known(t.liveAt)), ...also].filter((at) => at > from))].sort((a, b) => a - b);
  /** The topics a day left undone are owed, but for those the bank covers. */
  const leave = (undone: number[]): void => {
    for (const m of undone) {
      if (bank >= m) bank -= m;
      else debts.push(m);
    }
  };
  for (let d = 0; d <= days; d += 1) {
    const today = d === days;
    const reads = (readOn.get(d) ?? []).sort((a, b) => (readAt(a) === readAt(b) ? 0 : readAt(a) < readAt(b) ? -1 : 1));
    // When the doctor stopped (its start, with nothing read).
    const at = reads.length ? readAt(reads[reads.length - 1]!) : Number.NEGATIVE_INFINITY;
    const minutes = minutesAt(d, at);
    const read = reads.map(minutes);
    const skip = debts.length;
    const daysOf = (t: T): number => Math.ceil(minutes(t) / daily);
    if (bank >= daily) {
      // A banked day (today too): paid for, so it asks nothing, and whatever is read on it is read ahead.
      bank += read.reduce((sum, m) => sum + m, 0) - daily;
    } else if (reads.length) {
      // The plans Today showed that day: as it began, after each read and at each publication. The day asks the least.
      let undone: T[] | null = null;
      for (const moment of moments(d, Number.NEGATIVE_INFINITY, reads.map(readAt))) {
        const then = minutesAt(d, moment);
        const spent = reads.filter((t) => readAt(t) <= moment).reduce((sum, t) => sum + then(t), 0);
        const list = topics.filter((t) => (t.readDay === null || t.readDay > d || (t.readDay === d && readAt(t) > moment)) && liveBy(t, d, moment));
        // Behind, the day asks the topics after the ones owed; but never more than Today itself showed, from the first.
        for (const from of skip ? [skip, 0] : [0]) {
          const laid = list.slice(from, from + dayHolds(minutesOf(list, from, then), daily, spent));
          const still = laid.filter((t) => t.readDay !== d);
          if (!undone || still.length < undone.length) undone = still;
        }
      }
      if (!undone!.length) {
        // Done for the day. Beyond a day's time: a topic read takes one off what is owed, the rest is banked; so are
        // the days saved on a long note finished sooner than the days it was there to be read.
        const held = dayHolds(read, daily);
        const made = Math.min(debts.length, read.length - held);
        debts.length -= made;
        const saved = read[0]! > daily ? weight(read[0]!, daily) - daily * (1 + (had.get(reads[0]!) ?? 0)) : 0;
        bank += read.slice(held + made).reduce((sum, m) => sum + weight(m, daily), 0) + Math.max(0, saved);
      } else if (!today) leave(undone!.map(minutes));
    } else if (!today) {
      // Nothing finished. A long note not yet due at the head of the plan is the one in hand, behind or not;
      // otherwise the day asks the topics after the ones already owed.
      const shown = moments(d, at).map((moment) => {
        const list = unreadAt(d, moment);
        const first = list[0];
        const head = first && minutes(first) > daily && (led.get(first) ?? 0) < daysOf(first) ? first : list[skip];
        const long = head && minutes(head) > daily ? head : null;
        const left = long ? ((led.get(long) ?? 0) + 1 >= daysOf(long) ? 1 : 0) : dayHolds(minutesOf(list, skip, minutes), daily);
        return { list, left, long };
      });
      // The day asks what the plan it began with laid on it. A later plan of the day counts only for a long note it
      // put in hand, so a note that goes live late does not make a missed day cheaper.
      const plans = shown.filter((p, n) => n === 0 || p.long);
      for (const long of new Set(plans.flatMap((p) => (p.long ? [p.long] : [])))) had.set(long, (had.get(long) ?? 0) + 1);
      const asked = plans.reduce((least, p) => (p.left < least.left ? p : least));
      if (!asked.long) leave(asked.list.slice(skip, skip + asked.left).map(minutes));
      else if (plans.every((p) => p.long === asked.long)) {
        // A day on a long note counts only when that note led the plan all day: the doctor cannot have been on another.
        led.set(asked.long, (led.get(asked.long) ?? 0) + 1);
        if (asked.left) debts.push(weight(minutes(asked.long), daily));
      }
    }
    // The bank pays off what is owed, a whole topic at a time and the lightest first, each at the weight it was owed at.
    for (let n = lightest(debts); n >= 0 && bank >= debts[n]!; n = lightest(debts)) bank -= debts.splice(n, 1)[0]!;
    // The count never exceeds the notes there to read.
    debts.length = Math.min(debts.length, unreadAt(d, Number.POSITIVE_INFINITY).length);
    if (!today) behindAt.push(debts.length);
  }
  return { behindAt, behind: debts.length };
}
