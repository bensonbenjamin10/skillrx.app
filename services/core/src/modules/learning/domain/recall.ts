import { addDays, dateInZone, INDIA_TIME_ZONE, isTimeZone, type RecallRating } from '@skillrx/contracts';

/**
 * Daily recall (canon 07 part 7, R1-07): the reading day, the schedule and the session's order. Pure.
 *
 * Schedule (Leitner-style, ratings forgot · hard · gotIt). A card is due first on the doctor's next reading day after
 * it is made: that first gap is the ladder's first rung (1 day). Then:
 * - `forgot`: back to the first rung, due today, and appended again to the end of today's session (at most twice per
 *   session: the first and second `forgot` re-queue it, a third does not);
 * - `hard`:   the same rung, due tomorrow;
 * - `gotIt`:  the next rung (3, 7, 16, then 35 days, where it stays), due that many days from today.
 */

/** Days between reviews, by rung. A card's `step` indexes this. */
export const LADDER: readonly number[] = [1, 3, 7, 16, 35];
/** A reading day starts at 6 am in the doctor's zone: the same day as the meter's (billing.md). */
export const DAY_START_HOUR = 6;
/** About 20 seconds a card: 8 cards are a 3-minute recall. */
export const SECONDS_PER_CARD = 20;
/** Cards in a day's recall when the server sets none (RECALL_CARDS_PER_DAY). */
export const DEFAULT_CARDS_PER_DAY = 8;
/** How many times a card rated `forgot` comes back in the same session (it is re-queued at most twice). */
export const MAX_AGAIN = 2;

/** The doctor's reading day at `now`: the local date in `tz`, where the day turns at `startHour` (India when `tz` is unknown). */
export function readingDate(now: Date, tz: string, startHour = DAY_START_HOUR): string {
  const zone = isTimeZone(tz) ? tz : INDIA_TIME_ZONE;
  const hour = Number(new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', hourCycle: 'h23' }).format(now));
  const date = dateInZone(now, zone);
  return hour < startHour ? addDays(date, -1) : date;
}

export interface Scheduled {
  step: number;
  dueOn: string;
  /** True when the card comes back later in this session. */
  again: boolean;
}

/**
 * The next schedule of a card on rung `step` rated `rating` on reading day `today`. `timesQueued` is how many times the
 * card already stands in this session's queue; `sessionIsToday` is false for a late answer to an earlier day's
 * session (a WhatsApp reply the next morning), where a forgotten card is simply due today instead.
 */
export function schedule(step: number, rating: RecallRating, today: string, timesQueued = 1, sessionIsToday = true): Scheduled {
  if (rating === 'forgot') return { step: 0, dueOn: today, again: sessionIsToday && timesQueued <= MAX_AGAIN };
  if (rating === 'hard') return { step, dueOn: addDays(today, 1), again: false };
  const next = Math.min(step + 1, LADDER.length - 1);
  return { step: next, dueOn: addDays(today, LADDER[next]!), again: false };
}

/** Days until a card on rung `step` comes back if it is rated `gotIt` now ("Got it · in 3 days"). */
export const gotItInDays = (step: number): number => LADDER[Math.min(Math.max(step, 0) + 1, LADDER.length - 1)]!;

export interface Candidate {
  id: string;
  priority: number;
  dueOn: string;
  createdAt: Date;
  /** Order made in (ties of createdAt within a millisecond). */
  seq: number;
}

/** Recall order: the strongest reason first (confident misses, then misses, then right guesses, then the note's cards), then the longest overdue, then the oldest. */
export function recallOrder<T extends Candidate>(cards: readonly T[]): T[] {
  return [...cards].sort(
    (a, b) => a.priority - b.priority || a.dueOn.localeCompare(b.dueOn) || a.seq - b.seq || a.id.localeCompare(b.id),
  );
}

/** Note cards held for each session when any are due: a third of the day's number, at least 2 (never more than it). */
export const noteShare = (perDay: number): number => Math.min(perDay, Math.max(2, Math.ceil(perDay / 3)));

/**
 * A new session's cards (R1-07 review L8): question cards (`misses`, in recall order) come first, but a share of the
 * session (`noteShare`) is kept for the note's own cards (`notes`, in recall order) when any are due, so a doctor who
 * misses a lot still revisits their pearls, mnemonics and traps. Room either side leaves unused goes to the other.
 * In recall order, at most `perDay`.
 */
export function composeSession<T extends Candidate>(misses: readonly T[], notes: readonly T[], perDay: number): T[] {
  const keep = Math.min(notes.length, noteShare(perDay));
  const m = misses.slice(0, perDay - keep);
  const n = notes.slice(0, perDay - m.length);
  return recallOrder([...m, ...n]);
}

/**
 * The turns of a session still to rate, in order. A card queued twice (forgotten once) and rated once has its later
 * turn left. `rated` counts the ratings given per card in this session.
 */
export function pendingTurns(queue: readonly string[], rated: ReadonlyMap<string, number>): string[] {
  const seen = new Map<string, number>();
  const out: string[] = [];
  for (const id of queue) {
    const n = (seen.get(id) ?? 0) + 1;
    seen.set(id, n);
    if (n > (rated.get(id) ?? 0)) out.push(id);
  }
  return out;
}

/** Whole minutes for `cards` cards (0 for none). */
export const recallMinutes = (cards: number): number => Math.ceil((cards * SECONDS_PER_CARD) / 60);
