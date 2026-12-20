import { isDoctorsScroll } from './position';

/**
 * When a held place (R1-175, review M4: `anchor.ts`) starts, runs on and ends, and which scroll events are the doctor's.
 * Pure: what the reader knows now in, a decision out. `usePosition` holds the state and acts on these.
 */

/** How many of the reader's own recent offsets are kept: a late event from any of them is not hers (review M1). */
export const RECENT_OFFSETS = 3;

/**
 * The reader's own recent offsets with `y` (where it has just scrolled to) added last, the oldest dropped past `keep`.
 * On native, scroll events reach JS late and throttled, so the event for an earlier `scrollTo` can arrive after a later
 * one was made; it reports one of these.
 */
export function rememberOffset(recent: readonly number[], y: number, keep = RECENT_OFFSETS): number[] {
  return [...recent, y].slice(-keep);
}

/**
 * Whether a scroll event at `y` is the doctor's: it matches none of the offsets the reader itself recently scrolled to
 * (each allowing for the browser clamping it to the end of a short note). With none yet, the reader's offset is 0.
 */
export function isHerScroll(y: number, recent: readonly number[], contentHeight: number, viewHeight: number): boolean {
  const mine = recent.length ? recent : [0];
  return mine.every((to) => isDoctorsScroll(y, to, contentHeight, viewHeight));
}

/**
 * Whether a scroll event ends the held place: only one of hers (`isHerScroll`), and before the reader has put the place
 * back only if the view really moved (`y` against the offset `was` before the event): a turned window that moved nothing
 * reports the same offset and keeps the hold.
 */
export function endsHold(held: { applied: boolean } | null, y: number, was: number, hers: boolean): boolean {
  return !!held && hers && (held.applied || Math.abs(y - was) > 2);
}

/**
 * What the reader does when the window's shape changes:
 * - `restore`: she has not moved since the note opened at a place; the opening place is put back as the blocks settle.
 * - `extend`: a hold is still running (a browser window dragged wider); it keeps its first place and runs on.
 * - `take`: hold the words at the top of the view now (none when the note's head is at the top, `anchorAtTop`).
 */
export type ShapeHold = 'restore' | 'extend' | 'take';

export function holdOnShape(moved: boolean, opening: boolean, held: { until: number } | null, now: number): ShapeHold {
  if (!moved && opening) return 'restore';
  if (held && now <= held.until) return 'extend';
  return 'take';
}
