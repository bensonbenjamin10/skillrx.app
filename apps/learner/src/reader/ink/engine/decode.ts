import { decodeInkPoints, inkBounds, type InkFrameEntry, type InkPoint, type InkStroke } from '@skillrx/contracts';
import { writtenWidth } from './place';

/** `px` numbers are tenths of a px; `box` numbers are ten-thousandths of the picture's drawn width and height (contracts' ink.ts). */
export const PX_UNIT = 10;
export const BOX_UNIT = 10_000;

/**
 * One stroke as the reader draws it: its points in the space's own measure, read once. `px`: px from the top left of
 * the block's drawn view at the width it was written at. `box`: shares (0 to 1, a twentieth beyond each edge) of the
 * picture's drawn frame. `width`: the line's width in the same measure (px; a share of the picture's width).
 */
export interface InkLine {
  id: string;
  block: string;
  section: string;
  /** The block before its block when she wrote (with `section`, places ink whose block the note no longer has). */
  after: string | null;
  tool: InkStroke['tool'];
  colour: InkStroke['colour'];
  space: InkStroke['space'];
  /** False: the block changed since she wrote (or is gone): drawn dimmed beside it, never over the words. */
  fits: boolean;
  frame: InkFrameEntry;
  points: InkPoint[];
  width: number;
}

/**
 * The strokes of the list as lines. A stroke whose frame is not on the list, or whose points do not decode within its
 * bounds, is left out and counted (`skipped`): ink is extra, and one bad stroke never stops the rest from showing.
 */
export function decodeInk(strokes: readonly InkStroke[], frames: readonly InkFrameEntry[]): { lines: InkLine[]; skipped: number } {
  const byId = new Map(frames.map((f) => [f.id, f] as const));
  const lines: InkLine[] = [];
  let skipped = 0;
  for (const s of strokes) {
    const frame = byId.get(s.frame);
    // Bounded by the width the block was drawn at (a wide table's own, else the column's), as the server checks them (M1).
    const read = frame ? decodeInkPoints(s.points, inkBounds(s.space, writtenWidth(frame, s.block))) : null;
    if (!frame || !read?.ok) {
      skipped++;
      continue;
    }
    const unit = s.space === 'box' ? BOX_UNIT : PX_UNIT;
    lines.push({
      id: s.id,
      block: s.block,
      section: s.section,
      after: s.after,
      tool: s.tool,
      colour: s.colour,
      space: s.space,
      fits: s.fits,
      frame,
      points: read.points.map((p) => ({ x: p.x / unit, y: p.y / unit })),
      width: s.size / unit,
    });
  }
  return { lines, skipped };
}
