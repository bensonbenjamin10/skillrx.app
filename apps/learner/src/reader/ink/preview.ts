import { placeLine, writtenWidth, type InkLine, type PlacedLine } from './engine';

/** A picture's height over width where the note no longer has the picture to tell (L1). */
const UNKNOWN_RATIO = 3 / 4;

/**
 * Lines placed as she wrote them, for a card or the as-written sheet: `px` ink at its written place; `box` ink (shown
 * in a card only while the list is stale or its picture changed) on a picture of the width she wrote at, at the
 * picture's own height over width (`ratios`, from its asset), or 4:3 for a picture the note no longer has.
 */
export function asWritten(lines: readonly InkLine[], ratios?: ReadonlyMap<string, number>): PlacedLine[] {
  return lines.map((l) => {
    const width = writtenWidth(l.frame, l.block);
    return placeLine(l, { width, height: width * (ratios?.get(l.block) ?? UNKNOWN_RATIO) });
  });
}

/** "Written on your tablet", "… phone", or "… tablet and phone" when the lines come from both (L6). */
export function writtenOn(lines: readonly InkLine[]): string {
  const devices = new Set(lines.map((l) => l.frame.device));
  const named = (['tablet', 'phone'] as const).filter((d) => devices.has(d));
  return `Written on your ${named.length ? named.join(' and ') : 'tablet'}`;
}
