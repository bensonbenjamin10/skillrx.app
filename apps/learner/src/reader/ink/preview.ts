import { placeLine, writtenWidth, type InkLine, type PlacedLine } from './engine';

/**
 * Lines placed as she wrote them, for a card or the as-written sheet: `px` ink at its written place; `box` ink (shown
 * in a card only while the list is stale or its picture changed) on a picture of the width she wrote at, 4:3, since
 * the picture as it was is not on screen to measure.
 */
export function asWritten(lines: readonly InkLine[]): PlacedLine[] {
  return lines.map((l) => {
    const width = writtenWidth(l.frame, l.block);
    return placeLine(l, { width, height: (width * 3) / 4 });
  });
}

/** "Written on your tablet": the device of the first line's frame. */
export const writtenOn = (lines: readonly InkLine[]): string => `Written on your ${lines[0]?.frame.device === 'phone' ? 'phone' : 'tablet'}`;
