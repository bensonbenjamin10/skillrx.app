import type { InkChangeBody, InkChangeResponse } from '@skillrx/contracts';
import type { InkLine } from './engine';

/** What a dimmed stroke's buttons send: "Delete" erases it, "Keep it" keeps it where the section is now. */
export type InkSettle = 'erase' | 'keep';

/**
 * What became of a Delete or Keep it, for its card: `done` (taken and the list read again, or a Delete kept on the
 * device, which hides the ink at once); `waiting` (a Keep it kept on the device while offline: it moves once it syncs,
 * review M4); `failed` (refused, or its note's saving stopped: "Couldn't save. Try again.").
 */
export type SettleResult = 'done' | 'waiting' | 'failed';

/** Said on the card when a Delete or Keep it did not go through (the app's line for a change not saved). */
export const SETTLE_FAILED_LINE = 'Couldn’t save. Try again.';
/** Said to a screen reader once the cards have changed. */
export const SETTLED_WORDS: Record<InkSettle, string> = { erase: 'Ink deleted', keep: 'Ink kept' };

/**
 * One Delete or Keep it as one change: the note, the version on screen (a keep anchors to it), step 1 of a new change,
 * and the strokes in exactly one of `erase` or `keep`.
 */
export function settleBody(topic: string, version: number, ids: readonly string[], how: InkSettle): InkChangeBody {
  return { topic, version, step: 1, ...(how === 'erase' ? { erase: [...ids] } : { keep: [...ids] }) };
}

/**
 * Whether the server took the change (M2): a 200 can still drop ids (`place`: the version has no such block;
 * `noteChanged`; `notFound`), and then nothing changed for them. `already` is about added strokes and never fails one.
 */
export function settleTaken(r: Pick<InkChangeResponse, 'dropped'>): boolean {
  return r.dropped.every((d) => d.why === 'already');
}

/** A failed list load is asked again when back online, except a note that is not live (404): it never will be. */
export const retriesLoad = (code: string): boolean => code !== 'NOT_FOUND';

/** The list after an erase was taken: the erased strokes are off the screen at once, before the list is asked again. */
export const withoutErased = (lines: readonly InkLine[], ids: readonly string[]): InkLine[] => lines.filter((l) => !ids.includes(l.id));

/** The list was judged on another version than the one on screen (the note was republished while open). */
export const isStale = (liveVersion: number, version: number): boolean => liveVersion !== version;

/**
 * What the ink on screen is made of, as one string: equal strings plan the same cards and over-ink, so the reading
 * place is held (`hold`) only when this changes (N4). No lines is '' whatever the version, so an empty or unchanged
 * answer (every doctor with no ink) never holds, and the saved place's restore is left alone.
 */
export function shownKey(lines: readonly InkLine[] | null, stale: boolean): string {
  if (!lines?.length) return '';
  const each = lines.map((l) => [l.id, l.block, l.section, l.after ?? '', l.fits, l.space, l.side ?? '', l.frame.id].join(':'));
  return `${stale}|${each.sort().join(',')}`;
}
