import type { Meter } from '@skillrx/contracts';
import { everyMetered, heldAtLimit, libraryLimitOf, limitDayOf, RESET_GRACE_MS, type LibraryLimit, type LimitDay, type Metered } from '../../meter/limitView';

/**
 * The notes list's view of the daily limit (R1-179, review H2), pure so every step is tested. `unknown`: nothing known
 * yet, so the list holds its skeleton and taps wait; `holding`: drawn from what was known before, taps wait for the
 * new read; `ready`: drawn and tapped from the server's answer. The meter and Today's count are read together, and the
 * list changes only once both have answered (or `LIMIT_HOLD_MS` has passed), so a chip is never drawn and then taken
 * away, and a chevron never turns into a chip under a tap.
 */
export interface LimitState {
  phase: 'unknown' | 'holding' | 'ready';
  meter: Meter | null;
  day: LimitDay | null;
}

/** One focus's reads: each is its answer, `failed`, or not back yet (undefined). `capped`: the hold has run out. */
export interface Round {
  meter?: Meter | 'failed';
  day?: LimitDay | 'failed';
  capped: boolean;
}

/** Whether a known meter (with Today's count, at the limit) is enough to draw the list now. */
const complete = (meter: Meter | null, day: LimitDay | null): boolean => meter !== null && (meter.state !== 'limit' || day !== null);

/** The first frame: the shared last meter (`heldMeter`) and count, if they hold; otherwise the skeleton. */
export function seedState(meter: Meter | null, day: LimitDay | null): LimitState {
  return complete(meter, day) ? { phase: 'ready', meter, day } : { phase: 'unknown', meter: null, day };
}

/**
 * Coming back into focus: a meter that still holds (the reader may have kept a newer one) is drawn at once; otherwise
 * what was drawn stays and taps wait for the new read.
 */
export function focusState(prev: LimitState, meter: Meter | null, day: LimitDay | null): LimitState {
  if (complete(meter, day)) return { phase: 'ready', meter, day };
  return prev.phase === 'unknown' ? prev : { ...prev, phase: 'holding' };
}

/** A known limit whose reset is still ahead outlives a failed re-read (review L2); anything else is unknown then. */
function kept(prev: Meter | null, now: number): Meter | null {
  return prev?.state === 'limit' && (!prev.resetsAt || Date.parse(prev.resetsAt) > now) ? prev : null;
}

/** What the list shows after this round's answers so far; null: nothing changes yet. */
export function roundState(prev: LimitState, r: Round, now: number): LimitState | null {
  if (r.meter === undefined) {
    if (!r.capped || prev.phase === 'ready') return null;
    // The meter is slow: draw what is known (unknown: the list as it is; the reader holds the limit) and free the taps.
    return { phase: 'ready', meter: prev.phase === 'holding' ? prev.meter : null, day: prev.day };
  }
  const meter = r.meter === 'failed' ? kept(prev.meter, now) : r.meter;
  // At the limit the rows wait for Today too (the cards due, so Recall is never put in later), unless the hold has run out.
  if (meter?.state === 'limit' && r.day === undefined && !r.capped) return null;
  const day = r.day === undefined || r.day === 'failed' ? (prev.day ?? (meter?.state === 'limit' ? limitDayOf(null) : null)) : r.day;
  return { phase: 'ready', meter, day };
}

/** The limit the rows draw (chips, panel, preview); none while the list is still unknown. */
export const shownLimit = (s: LimitState): LibraryLimit | null => (s.phase === 'unknown' ? null : libraryLimitOf(s.meter));

/**
 * What a tap on a note does (rule 3): `hold` until the list is known, `limit` (the limit sheet, never the note) for a
 * held note, else `open`. Just past the reset (`RESET_GRACE_MS`) the note opens and the reader asks the server; later,
 * a limit the server still says (this device's clock ahead, review L1) holds again. `plansReady`: the plans read ahead
 * at the limit are back; until then a tap that would open the limit sheet is held too, so the sheet opens whole (a tap
 * on Library Home's Continue card can come before the limit is known, R1-179 follow-up). `metered`: billing's word on
 * the note (R1-186, `meteredNotes`); a note it does not meter (the taster, every note with a plan or a grant) opens.
 */
export function gateMove(s: LimitState, slug: string, now: number, plansReady = true, metered: Metered = everyMetered): 'open' | 'limit' | 'hold' {
  const move = gateOf(s, slug, now, metered);
  return move === 'limit' && !plansReady ? 'hold' : move;
}

function gateOf(s: LimitState, slug: string, now: number, metered: Metered): 'open' | 'limit' | 'hold' {
  if (s.phase !== 'ready') return 'hold';
  const limit = libraryLimitOf(s.meter);
  if (!limit) return 'open';
  const past = limit.resetsAt ? now - Date.parse(limit.resetsAt) : -1;
  if (past >= 0 && past < RESET_GRACE_MS) return 'open';
  return heldAtLimit(slug, limit, metered) ? 'limit' : 'open';
}

/**
 * Whether a part holds its loading shapes for the limit (review H2): whenever its page is ready while the limit is still
 * unknown, so a panel or a chip is never put in above rows already drawn. A part opened again draws its kept page at once
 * only when the shared last meter still holds (`heldMeter`, `meterHolds`), because then `seedState` knows the limit from
 * the first frame. With a meter that has expired (a free or lastFive meter older than its time left) it holds the shapes
 * until the meter answers or `LIMIT_HOLD_MS` passes, as before: drawn early, that page moved down by the limit panel's
 * height when the answer was "limit" (RCA build 4 review, HIGH-1).
 */
export const holdsForLimit = (ready: boolean, known: boolean): boolean => ready && !known;
