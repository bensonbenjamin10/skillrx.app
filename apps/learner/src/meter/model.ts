import { ApiCallError } from '@skillrx/api-client';
import type { Meter, TopicMeter } from '@skillrx/contracts';

/**
 * What the reader does with the meter the server sent (spine step 12). The server decides the state and refuses
 * progress past the stop; the app only shows it, and never hides what the doctor already reached.
 */

/** The reader shows the meter only in the last free minutes (canon 07). */
export const showsMeter = (m: Pick<Meter, 'state'> | null): boolean => m?.state === 'lastFive';

/** The server refused progress because today's free time is used up: a terminal state, never a failure to retry. */
export const isMeterLimit = (e: unknown): boolean => e instanceof ApiCallError && e.code === 'METER_LIMIT';

/**
 * At the limit, the last block the reader shows: the later of the block the doctor was in when free time ran out here
 * (`stopBlockId`) and the furthest block the server holds as reached (`reached`): the same rule the server applies to
 * saves and answers, so nothing shown is refused. -1: nothing in this note is open (a metered note opened after the
 * limit). Null: no limit here.
 */
export function readableIndex(ids: readonly string[], m: Pick<TopicMeter, 'state' | 'stopBlockId'> | null, reached: ReadonlyArray<string | null>): number | null {
  if (m?.state !== 'limit') return null;
  return Math.max(-1, ...[m.stopBlockId, ...reached].map((id) => (id ? ids.indexOf(id) : -1)));
}

/** "5 min" of free reading left, rounding up: a doctor with 10 s left still has "1 min". */
export const minutesLeftOf = (remainingSeconds: number): number => Math.max(0, Math.ceil(remainingSeconds / 60));

/** A space that never breaks a line: "6 am" stays on one line. */
export const NBSP = '\u00a0';

/** "6 am", "6:30 am", "12 pm" on this device's clock; the number and "am" never split across lines. */
export function clockLabel(d: Date): string {
  const h = d.getHours();
  const m = d.getMinutes();
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}${m ? `:${String(m).padStart(2, '0')}` : ''}${NBSP}${h < 12 ? 'am' : 'pm'}`;
}

/** When free time comes back: "tomorrow at 6 am", "today at 6 am", or a date for anything further. */
export function whenBack(resetsAt: string | null, now: Date): string | null {
  if (!resetsAt) return null;
  const at = new Date(resetsAt);
  const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const days = Math.round((day(at) - day(now)) / 86_400_000);
  if (days <= 0) return `today at ${clockLabel(at)}`;
  if (days === 1) return `tomorrow at ${clockLabel(at)}`;
  return `on ${at.getDate()}/${at.getMonth() + 1} at ${clockLabel(at)}`;
}

/**
 * The one sentence for when free reading comes back (round 2, A37), the same on Today, in the plans and where a note
 * stops: "Free reading is back tomorrow at 6 am" ("today at 6 am" only between midnight and the reset).
 */
export function freeResetLabel(resetsAt: string | null, now: Date): string {
  const back = whenBack(resetsAt, now);
  return back ? `Free reading is back ${back}` : 'Free reading comes back when your daily free time resets';
}

/** Whole rupees with Indian digit grouping: ₹3,999 and ₹1,23,456. */
export function rupees(n: number): string {
  const s = String(Math.round(Math.abs(n)));
  const last3 = s.slice(-3);
  const rest = s.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `₹${rest ? `${rest},${last3}` : last3}`;
}

/**
 * Today's line under the session (board "Today"): free reading left ("14 min free today", one line beside "See plans ›"
 * on a phone: round 3, A3-13), or when it is back once used up. Null with a plan.
 */
export function todayLine(m: Meter | null, now: Date): string | null {
  if (!m || m.state === 'unlimited' || m.state === 'exempt') return null;
  if (m.state === 'limit') return freeResetLabel(m.resetsAt, now);
  return `${minutesLeftOf(m.remainingSeconds)} min free today`;
}

/**
 * Reads Today's meter once: its answer, or null (unknown) when it could not be read, so Today never acts on a stale
 * meter. An answer that is no longer the latest read (`isCurrent`) is dropped.
 */
export function readTodayMeter(fetch: () => Promise<{ meter: Meter }>, isCurrent: () => boolean, set: (m: Meter | null) => void): Promise<void> {
  return fetch().then(
    (r) => {
      if (isCurrent()) set(r.meter);
    },
    () => {
      if (isCurrent()) set(null);
    },
  );
}

/**
 * Today offers tomorrow's topic as a head start only once the meter is known and free reading is left: while it is
 * unknown (loading, or it could not be read) the offer waits, so it never appears and then vanishes.
 */
export const headStartOffered = (m: Pick<Meter, 'state'> | null): boolean => m !== null && m.state !== 'limit';

/**
 * Whether Today offers "Skip to the note" past recall. `offered` only when the note would open: the meter is known,
 * and free reading is left (or the doctor has a plan) or the note is the taster, which is never metered. At the limit
 * the note would only open on its stop and send the doctor back to recall, and a meter that could not be read says
 * nothing: `none`. `waiting` while the first read is still out: the card keeps the link's room, so the link arrives
 * without moving anything, and is never shown and then taken away.
 */
export type SkipOffer = 'offered' | 'waiting' | 'none';

/**
 * Back on Today, whether the meter read `ageMs` ago still says what the next read will about free reading being left.
 * Free time falls no faster than the clock, so a meter with more left than the time gone by holds, and Today keeps
 * showing what it showed; with less, the limit may have been reached in the note (a free doctor who skipped to it),
 * and the link waits for the new read: a doctor is never offered a link that the next moment takes away. A limit
 * holds until its reset, a plan holds, and a meter that could not be read showed nothing to take away.
 */
export function meterHolds(m: Pick<Meter, 'state' | 'remainingSeconds' | 'resetsAt'> | null, ageMs: number, now: number): boolean {
  if (m === null) return true;
  if (m.state === 'limit') return m.resetsAt === null || Date.parse(m.resetsAt) > now;
  if (m.state === 'free' || m.state === 'lastFive') return ageMs < m.remainingSeconds * 1000;
  return true;
}
export function skipOffer(settled: boolean, m: Pick<Meter, 'state'> | null, taster: boolean): SkipOffer {
  if (!settled) return 'waiting';
  return m !== null && (taster || m.state !== 'limit') ? 'offered' : 'none';
}

/**
 * The line where a note stops at the limit. A note with nothing open says when it opens again from the meter's reset
 * ("…with free reading today at 6 am" between midnight and the reset, "tomorrow at 6 am" after it), never assuming
 * tomorrow.
 */
export function limitEndLine(nothingOpen: boolean, resetsAt: string | null, now: Date): string {
  if (!nothingOpen) return `You finished this section. ${freeResetLabel(resetsAt, now)}.`;
  return `${freeResetLabel(resetsAt, now)}. This note opens then.`;
}
