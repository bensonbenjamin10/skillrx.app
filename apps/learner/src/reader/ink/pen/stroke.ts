import { encodeInkPoints, INK_CHANGE_ADDS_MAX, INK_CHANGE_POINTS_MAX, INK_POINTS_MAX, inkBounds, inkMarginBounds, type HighlightColour, type InkBounds, type InkPoint, type InkSide, type InkSpace, type NewInkStroke } from '@skillrx/contracts';
import { BOX_UNIT, PX_UNIT, simplify, smooth } from '../engine';
import type { OriginRect } from './hit';

/** Line widths in px as she draws (the contract has no pressure, so a line is one width end to end). */
export const PEN_WIDTH_PX = 2.5;
/** The highlighter's band: about a line of the note's text, drawn see-through. */
export const HIGHLIGHTER_WIDTH_PX = 18;
/** How far a kept point may stray from the drawn line (the codec's note: about 0.5 px). */
export const SIMPLIFY_PX = 0.5;
/** Smoothing passes over the raw samples before simplifying (the pen sends ~360 a second). */
export const SMOOTH_PASSES = 2;

export type InkTool = NewInkStroke['tool'];

/** A stroke as drawn: its points from the pen surface's top left, in px. */
export interface Drawn {
  tool: InkTool;
  colour: HighlightColour;
  points: readonly InkPoint[];
}

/** The stroke's width in px. */
export const widthPx = (tool: InkTool): number => (tool === 'highlighter' ? HIGHLIGHTER_WIDTH_PX : PEN_WIDTH_PX);

/** Surface px into the block's own space: px from its origin, or shares of the picture's frame (`box`). */
export function toSpace(points: readonly InkPoint[], rect: OriginRect): InkPoint[] {
  if (rect.space === 'px') return points.map((p) => ({ x: p.x - rect.x, y: p.y - rect.y }));
  const w = rect.width || 1;
  const h = rect.height || 1;
  return points.map((p) => ({ x: (p.x - rect.x) / w, y: (p.y - rect.y) / h }));
}

/**
 * Pieces of at most `max` points (the contract's 2,000 a stroke). Each piece starts where the one before ended, so the
 * line drawn is unbroken.
 */
export function splitPoints(points: readonly InkPoint[], max = INK_POINTS_MAX): InkPoint[][] {
  if (points.length <= max) return [[...points]];
  const out: InkPoint[][] = [];
  for (let start = 0; start < points.length - 1; start += max - 1) out.push(points.slice(start, start + max));
  return out;
}

/**
 * Points in the space's whole units (tenths of a px; ten-thousandths of the picture), kept inside the bounds, repeats
 * dropped. `boundsWidth`: the width the block is drawn at (`writtenWidth`: a wide table's own, else the column's), the
 * width the server bounds it by.
 */
export function toUnits(points: readonly InkPoint[], space: InkSpace, boundsWidth: number, b: InkBounds = inkBounds(space, boundsWidth)): InkPoint[] {
  const unit = space === 'box' ? BOX_UNIT : PX_UNIT;
  const out: InkPoint[] = [];
  for (const p of points) {
    const q = { x: Math.min(b.maxX, Math.max(b.minX, Math.round(p.x * unit))), y: Math.min(b.maxY, Math.max(b.minY, Math.round(p.y * unit))) };
    const last = out[out.length - 1];
    if (!last || last.x !== q.x || last.y !== q.y) out.push(q);
  }
  return out;
}

/** The line's width in the space's units: tenths of a px, or ten-thousandths of the picture's width (1 to 2,000). */
export function sizeIn(space: InkSpace, px: number, rect: Pick<OriginRect, 'width'>): number {
  const n = space === 'box' ? (px / Math.max(1, rect.width)) * BOX_UNIT : px * PX_UNIT;
  return Math.min(2000, Math.max(1, Math.round(n)));
}

/** A stroke ready to add: what is sent, and its points as the reader draws them (in the space's own measure). */
export interface BuiltStroke {
  stroke: NewInkStroke;
  points: InkPoint[];
  width: number;
}

/**
 * One drawn stroke as strokes to add on its block (`rect`): smoothed and simplified in px, put in the block's space,
 * cut into pieces of at most 2,000 points, each encoded inside its bounds so the server never drops it as `invalid`.
 * A stroke past the change's 20,000 points is cut there (nobody draws that much in one go). `boundsWidth`: as `toUnits`.
 * `side`: a margin note (R1-174): `rect` is its row at that column edge, `boundsWidth` the column's width, and its
 * bounds the contract's margin bounds (`inkMarginBounds`), as the server checks them.
 */
export function buildStrokes(drawn: Drawn, rect: OriginRect, boundsWidth: number, newId: () => string, side?: InkSide): BuiltStroke[] {
  if (!drawn.points.length) return [];
  const bounds = side ? inkMarginBounds(side, boundsWidth) : inkBounds(rect.space, boundsWidth);
  const simple = simplify(smooth(drawn.points, SMOOTH_PASSES), SIMPLIFY_PX);
  const units = toUnits(toSpace(simple, rect), rect.space, boundsWidth, bounds).slice(0, INK_CHANGE_POINTS_MAX - INK_CHANGE_POINTS_MAX / INK_POINTS_MAX);
  const unit = rect.space === 'box' ? BOX_UNIT : PX_UNIT;
  const size = sizeIn(rect.space, widthPx(drawn.tool), rect);
  return splitPoints(units)
    .slice(0, INK_CHANGE_ADDS_MAX)
    .map((pts) => ({
      stroke: { id: newId(), block: rect.block, tool: drawn.tool, colour: drawn.colour, size, space: rect.space, ...(side ? { side } : {}), points: encodeInkPoints(pts, bounds) },
      points: pts.map((p) => ({ x: p.x / unit, y: p.y / unit })),
      width: size / unit,
    }));
}
