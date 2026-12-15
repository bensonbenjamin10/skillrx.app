import { inkExtent, placeLine, writtenWidth, type InkLine, type PlacedLine } from './engine';

/** A picture's height over width where the note no longer has the picture to tell (L1). */
const UNKNOWN_RATIO = 3 / 4;

/** The room between one block's ink and the next block's, in a card or the as-written sheet (N1). */
export const BLOCK_GAP_PX = 16;

/**
 * Lines placed as she wrote them, for a card or the as-written sheet: `px` ink at its written place; `box` ink (shown
 * in a card only while the list is stale or its picture changed) on a picture of the width she wrote at, at the
 * picture's own height over width (`ratios`, from its asset), or 4:3 for a picture the note no longer has.
 * Each block's ink starts at its own block's top left, so ink from several blocks (a section's free-ink card) would
 * pile up: the first block's ink stays where she wrote it, and each next block's (in the order they come) starts
 * `BLOCK_GAP_PX` under the bottom of the ink above it (N1). Across, every line keeps its written place.
 */
export function asWritten(lines: readonly InkLine[], ratios?: ReadonlyMap<string, number>): PlacedLine[] {
  const byBlock = new Map<string, PlacedLine[]>();
  for (const l of lines) {
    const width = writtenWidth(l.frame, l.block);
    const placed = placeLine(l, { width, height: width * (ratios?.get(l.block) ?? UNKNOWN_RATIO) });
    byBlock.set(l.block, [...(byBlock.get(l.block) ?? []), placed]);
  }
  const out: PlacedLine[] = [];
  let below: number | null = null;
  for (const group of byBlock.values()) {
    const e = inkExtent(group);
    if (!e) {
      out.push(...group);
      continue;
    }
    const dy: number = below === null ? 0 : below + BLOCK_GAP_PX - e.minY;
    out.push(...(dy === 0 ? group : group.map((p) => ({ ...p, points: p.points.map((q) => ({ x: q.x, y: q.y + dy })) }))));
    below = e.maxY + dy;
  }
  return out;
}

/** "Written on your tablet", "… phone", or "… tablet and phone" when the lines come from both (L6). */
export function writtenOn(lines: readonly InkLine[]): string {
  const devices = new Set(lines.map((l) => l.frame.device));
  const named = (['tablet', 'phone'] as const).filter((d) => devices.has(d));
  return `Written on your ${named.length ? named.join(' and ') : 'tablet'}`;
}
