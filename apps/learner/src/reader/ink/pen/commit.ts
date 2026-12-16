import type { Block, InkPoint } from '@skillrx/contracts';
import { placeLine, writtenWidth, type InkHere, type InkLine } from '../engine';
import { penFrame, type InkDevice } from './frame';
import { blockAt, type HitLine, type OriginRect } from './hit';
import { marginOf, marginRect } from './margin';
import { addChange, type LocalChange } from './steps';
import { buildStrokes, type Drawn } from './stroke';
import { logCode } from '../log';

/** Measures the ink origins of these blocks from the pen's surface (those not on screen are left out). */
export type MeasureOrigins = (blocks: readonly string[]) => Promise<OriginRect[]>;
/** The ink origins of the blocks around a point of the pen's surface, freshly measured (`measure.ts`, `originsNear`). */
export type RectsNear = (p: InkPoint) => Promise<readonly OriginRect[]>;

export interface Writing {
  topic: string;
  version: number;
  /** The blocks shown, in order. */
  blocks: readonly Block[];
  here: InkHere;
  device: InkDevice;
  newId: () => string;
  /**
   * The blocks' rows around a point (R1-174, `margin.ts`): on a tablet a stroke that starts in the margin beside a block
   * is a margin note. Absent, or on a phone (phones have no margin, board rule 5): column ink, as before.
   */
  rowsNear?: RectsNear;
}

/**
 * One lifted stroke as a change (null: nothing to add, with a typed code why). It belongs to the block under its first
 * point, else the nearest text block; its points are measured from that block's ink origin (`InkOrigin`, the one view
 * saved ink is drawn from), so it shows where it was drawn.
 */
export async function strokeChange(drawn: Drawn, near: RectsNear, w: Writing): Promise<LocalChange | null> {
  const first = drawn.points[0];
  if (!first) return null;
  const rects = await near(first);
  const margin = w.rowsNear && w.device === 'tablet' ? marginOf(first, rects, await w.rowsNear(first)) : null;
  if (margin) {
    // No `blockWidths` entry: a margin note's bounds come from the column's width and its side, never its block's.
    const frame = penFrame(w.here, w.device);
    if (!frame) return warn('READER_PEN_NO_FRAME');
    const built = buildStrokes(drawn, marginRect(margin), frame.width, w.newId, margin.side);
    return built.length ? addChange(w.newId(), w.topic, w.version, frame, built, w.blocks) : null;
  }
  const rect = blockAt(first, rects);
  if (!rect) return warn('READER_PEN_NO_BLOCK');
  // Every `px` block's drawn width is recorded (R1-167 device check): the plan compares it with the block's width now.
  const frame = penFrame(w.here, w.device, rect.space === 'px' ? { block: rect.block, width: rect.width } : undefined);
  if (!frame) return warn('READER_PEN_NO_FRAME');
  // Bounds by the width the block is drawn at (a wide table's own), exactly as the server checks them (M1).
  const built = buildStrokes(drawn, rect, writtenWidth(frame, rect.block), w.newId);
  return built.length ? addChange(w.newId(), w.topic, w.version, frame, built, w.blocks) : null;
}

function warn(code: string): null {
  logCode(code);
  return null;
}

/** The lines over the words now (the plan's `over`), placed in the pen surface's px for the eraser. */
export function hitLinesOf(over: ReadonlyMap<string, readonly InkLine[]>, rects: readonly OriginRect[]): HitLine[] {
  const out: HitLine[] = [];
  for (const r of rects) {
    for (const l of over.get(r.block) ?? []) {
      const p = placeLine(l, r);
      out.push({ id: l.id, width: p.width, points: p.points.map((q) => ({ x: q.x + r.x, y: q.y + r.y })) });
    }
  }
  return out;
}
