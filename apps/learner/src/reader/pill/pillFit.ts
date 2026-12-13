/**
 * How the selection pill's words fit the room it has (rules 6 and 7 of the selection pill): all three actions with
 * their words; "Save" for "Save section" on a narrower phone; Highlight and Save as icons alone where even that cannot
 * fit (a window about 320 wide, or very large system type). Ask Rx always keeps its words. Rule 6 keeps the pill within
 * the window less 32: with all its words it is 381 wide, so 412 reads "Save section" and 402 and 390 read "Save".
 */
export type PillWords = 'full' | 'short' | 'icons';

/** The width of the pill's layer (the window on a phone) from which each form fits, at the system's own type size: the form's own width (381, 324) and 15 px clear each side. */
export const PILL_FITS = { full: 411, short: 354 } as const;

/** `slot`: the width the pill's layer was laid out at (0: not yet); `fontScale`: the system's type size, 1 as set. */
export function pillWords(slot: number, fontScale: number): PillWords {
  if (slot <= 0) return 'short';
  const room = slot / Math.max(1, fontScale);
  return room >= PILL_FITS.full ? 'full' : room >= PILL_FITS.short ? 'short' : 'icons';
}

/** The pill's actions in the order they stand. */
export type PillActionKind = 'ask' | 'highlight' | 'save';

/** What an action reads, and its name for a screen reader (the name never shortens). */
export const PILL_COPY: Record<PillActionKind, { name: string; words: Record<PillWords, string | null> }> = {
  ask: { name: 'Ask Rx about the selected text', words: { full: 'Ask Rx', short: 'Ask Rx', icons: 'Ask Rx' } },
  highlight: { name: 'Highlight the selected text', words: { full: 'Highlight', short: 'Highlight', icons: null } },
  save: { name: 'Save this section', words: { full: 'Save section', short: 'Save', icons: null } },
};

/** The action the arrow keys move to from `from` (the web's toolbar): it stops at the ends. */
export const arrowTo = (count: number, from: number, key: string): number =>
  key === 'ArrowRight' ? Math.min(count - 1, from + 1) : key === 'ArrowLeft' ? Math.max(0, from - 1) : key === 'Home' ? 0 : key === 'End' ? count - 1 : from;
