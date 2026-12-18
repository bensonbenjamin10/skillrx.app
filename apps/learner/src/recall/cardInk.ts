import type { InkLine } from '../reader/ink/engine';

/**
 * A recall card's ink (board PenAcrossApp, "Recall: your ink comes with the card"; R1-173): the strokes she wrote on the
 * block the card was made from, read-only, as written. None: the card has no source block, or she wrote nothing
 * there. `dimmed`: every stroke was written before the block changed (the reader draws them dimmed too). Pure.
 */
export interface CardInk {
  lines: readonly InkLine[];
  dimmed: boolean;
}

export function cardInk(lines: readonly InkLine[] | null, block: string | null): CardInk | null {
  if (!lines || !block) return null;
  const mine = lines.filter((l) => l.block === block);
  return mine.length ? { lines: mine, dimmed: mine.every((l) => !l.fits) } : null;
}

/** "From the note: Duke criteria": the section the block sits in. */
export const cardInkLabel = (section: string): string => `From the note: ${section}`;
