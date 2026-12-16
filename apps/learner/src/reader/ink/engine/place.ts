import { inkFrameMatters, type InkFrameEntry, type InkPoint } from '@skillrx/contracts';
import type { InkLine } from './decode';

/** Where the note is read now: what decides whether `px` ink can sit over the same words it was written on. */
export interface InkHere {
  /** The web never writes ink (frames are only 'ios' or 'android'), so `px` ink is always a card there. */
  platform: 'ios' | 'android' | 'web';
  /** The reader's typography version (`INK_LAYOUT`): bumped when line metrics change. */
  layout: number;
  /** The text scale, rounded to 0.01 as frames carry it. */
  textScale: number;
  /** The reading column's width now, in px. */
  columnWidth: number;
}

/**
 * The as-written threshold: `px` ink shows over the words only where the platform, the layout version and the text
 * scale are the same as when it was written, and the width it was written at (the column's, or the block's own
 * drawn width where the frame lists one: a wide table) is within this many px of the width now. Frames carry whole
 * px, so 1 px is rounding and nothing more: any real change of width can move a line break, and ink over the wrong
 * words is worse than ink in a card. The device is not compared (contracts: a phone and a tablet at the same frame
 * wrap the same).
 */
export const INK_WIDTH_SLACK_PX = 1;
/** Text scales are rounded to 0.01; anything closer than half a step is the same scale. */
const SCALE_SLACK = 0.005;

/**
 * The width the block was drawn at when she wrote: its own entry, else the column's. Which blocks get an entry
 * (`blockWidths`): every `px` block the pen writes on since the R1-167 device check, its ink origin's measured width;
 * before it only a table drawn as a grid (M1). Frames without an entry are judged on the column's width.
 */
export const writtenWidth = (frame: Pick<InkFrameEntry, 'width' | 'blockWidths'>, block: string): number => frame.blockWidths?.[block] ?? frame.width;

/**
 * Whether ink written in `frame` sits over the same words here. `blockWidth`: the block's drawn width now, needed
 * only when the frame lists the block's width (unknown yet: not in place, so nothing jumps onto the words late).
 */
export function fitsAsWritten(frame: InkFrameEntry, block: string, here: InkHere, blockWidth?: number): boolean {
  if (here.platform !== frame.platform || here.layout !== frame.layout) return false;
  if (Math.abs(here.textScale - frame.textScale) > SCALE_SLACK) return false;
  const own = frame.blockWidths?.[block];
  const now = own === undefined ? here.columnWidth : blockWidth;
  return now !== undefined && Math.abs(now - (own ?? frame.width)) <= INK_WIDTH_SLACK_PX;
}

/**
 * How a line shows: `over` the block, in a `card` after it ("Your ink · Written on your tablet"), `dimmed` (its block
 * changed), or in the `margin` beside it (a margin note, R1-174).
 */
export type InkShow = 'over' | 'card' | 'dimmed' | 'margin';

/**
 * Only column `px` ink is judged by its frame (contracts `inkFrameMatters`): `box` ink scales with its picture, so it is
 * always over it while the picture fits, and a margin note stands beside its block at any frame, the web too.
 */
export function showAs(line: InkLine, here: InkHere, blockWidth?: number): InkShow {
  if (!line.fits) return 'dimmed';
  if (!inkFrameMatters(line)) return line.side ? 'margin' : 'over';
  return fitsAsWritten(line.frame, line.block, here, blockWidth) ? 'over' : 'card';
}

export interface SortedInk {
  over: InkLine[];
  card: InkLine[];
  dimmed: InkLine[];
  margin: InkLine[];
}

/** One block's lines, sorted by how they show. */
export function sortInk(lines: readonly InkLine[], here: InkHere, blockWidth?: number): SortedInk {
  const out: SortedInk = { over: [], card: [], dimmed: [], margin: [] };
  for (const l of lines) out[showAs(l, here, blockWidth)].push(l);
  return out;
}

/** A line placed in a rect: points and width in px from the rect's top left. */
export interface PlacedLine {
  line: InkLine;
  points: InkPoint[];
  width: number;
}

/**
 * A line in the block's drawn rect. `px` ink is already in px from the block's top left (shown over the block only at
 * its written width, so no scaling); `box` ink is scaled to the picture's drawn size, its width with the picture's width.
 */
export function placeLine(line: InkLine, rect: { width: number; height: number }): PlacedLine {
  if (line.side) return placeMargin(line, line.frame.width);
  if (line.space === 'px') return { line, points: line.points, width: line.width };
  return { line, points: line.points.map((p) => ({ x: p.x * rect.width, y: p.y * rect.height })), width: line.width * rect.width };
}

/**
 * A margin note (R1-174) placed beside a column `columnWidth` px wide, in px from the column's top left at its block's
 * top: a left note's x is from the left edge already; a right note's is from the right edge, so it moves with it. Its
 * distance from the edge and from the block's top are kept whatever the width (board rule 3). As written (a card, My
 * marks, a recall card) it is placed beside the column it was written at (`frame.width`).
 */
export function placeMargin(line: InkLine, columnWidth: number): PlacedLine {
  const dx = line.side === 'right' ? columnWidth : 0;
  return { line, points: dx ? line.points.map((p) => ({ x: p.x + dx, y: p.y })) : line.points, width: line.width };
}

export interface InkExtent {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

/** The box the placed lines cover, their widths included; null for none. */
export function inkExtent(lines: readonly PlacedLine[]): InkExtent | null {
  let e: InkExtent | null = null;
  for (const l of lines) {
    const r = l.width / 2;
    for (const p of l.points) {
      e = e
        ? { minX: Math.min(e.minX, p.x - r), minY: Math.min(e.minY, p.y - r), maxX: Math.max(e.maxX, p.x + r), maxY: Math.max(e.maxY, p.y + r) }
        : { minX: p.x - r, minY: p.y - r, maxX: p.x + r, maxY: p.y + r };
    }
  }
  return e;
}

/**
 * Placed lines moved to start at (0, 0) and shrunk to fit `maxWidth` and `maxHeight` (never grown): ink in a card,
 * at most as big as she wrote it. Returns the lines and the size they take.
 */
export function fitInk(lines: readonly PlacedLine[], maxWidth: number, maxHeight = Infinity): { lines: PlacedLine[]; width: number; height: number } {
  const e = inkExtent(lines);
  if (!e || maxWidth <= 0) return { lines: [], width: 0, height: 0 };
  const w = e.maxX - e.minX;
  const h = e.maxY - e.minY;
  const k = Math.min(1, w > 0 ? maxWidth / w : 1, h > 0 ? maxHeight / h : 1);
  return {
    lines: lines.map((l) => ({ line: l.line, width: l.width * k, points: l.points.map((p) => ({ x: (p.x - e.minX) * k, y: (p.y - e.minY) * k })) })),
    width: w * k,
    height: h * k,
  };
}

/**
 * The canvas that holds a rect's lines, ink in the margins included (a note beside a paragraph runs left of it): its
 * place from the rect's top left and its size, with the lines moved into it. Neither painter has to draw outside its
 * own box (Skia's canvas clips there; the web's would not, so both behave the same).
 */
export function canvasFor(lines: readonly PlacedLine[], rect: { width: number; height: number }): { left: number; top: number; width: number; height: number; lines: PlacedLine[] } {
  const e = inkExtent(lines);
  const left = Math.floor(Math.min(0, e?.minX ?? 0));
  const top = Math.floor(Math.min(0, e?.minY ?? 0));
  const right = Math.ceil(Math.max(rect.width, e?.maxX ?? 0));
  const bottom = Math.ceil(Math.max(rect.height, e?.maxY ?? 0));
  const moved = left === 0 && top === 0 ? [...lines] : lines.map((l) => ({ line: l.line, width: l.width, points: l.points.map((p) => ({ x: p.x - left, y: p.y - top })) }));
  return { left, top, width: right - left, height: bottom - top, lines: moved };
}
