import { decodeInkPoints, inkBounds, inkMarginBounds, type InkBounds, type InkFrameEntry, type InkPoint, type InkSide, type InkStroke } from '@skillrx/contracts';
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
  /**
   * A margin note (R1-183/R1-174, D-86): written beside the column, `left` or `right`. Its x is from that column edge
   * (growing right, as on the column), its y from its block's top; it is placed by those alone, at any frame.
   */
  side?: InkSide;
  /** When it was written (the list's `at`); absent for this visit's strokes and ink waiting on the device. */
  at?: string;
  /** False: the block changed since she wrote (or is gone): drawn dimmed beside it, never over the words. */
  fits: boolean;
  frame: InkFrameEntry;
  points: InkPoint[];
  width: number;
}

/**
 * A stroke's bounds, as the server checks them: a margin note's from the column's width and its side; other `px` ink
 * from the width its block was drawn at (a wide table's own, else the column's, M1); `box` ink the picture's shares.
 */
export const boundsOf = (s: Pick<InkStroke, 'space' | 'block'> & { side?: InkSide | null }, frame: Pick<InkFrameEntry, 'width' | 'blockWidths'>): InkBounds =>
  s.side ? inkMarginBounds(s.side, frame.width) : inkBounds(s.space, writtenWidth(frame, s.block));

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
    const read = frame ? decodeInkPoints(s.points, boundsOf(s, frame)) : null;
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
      ...(s.side ? { side: s.side } : {}),
      ...(s.at ? { at: s.at } : {}),
      fits: s.fits,
      frame,
      points: read.points.map((p) => ({ x: p.x / unit, y: p.y / unit })),
      width: s.size / unit,
    });
  }
  return { lines, skipped };
}
