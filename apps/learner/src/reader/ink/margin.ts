import { formatDayMonth, indiaToday, type Block } from '@skillrx/contracts';
import { plain } from '../model';
import { firstWords } from '../marks/markRows';
import { inkExtent, placeMargin, type InkLine, type PlacedLine } from './engine';

/**
 * Margin notes as the reader shows them (R1-174; pen margin boards, D-86: Main, MarginPortrait, MarginPhone,
 * MarginPhoneOpen, MarginWeb). A margin note stands beside its block, at its distance from the column edge and from the
 * block's top, where the margin has room for it; where it has not (a tablet held upright, a small web window) it folds
 * into a tab at the block's edge, and a phone always folds them (rule 5). Pure.
 */

/** The room beside the column, from the layout seam (`marginLeft`, `marginRight`). */
export interface MarginRoom {
  left: number;
  right: number;
}

/** A block's margin notes, split into those that stand in the margin and those folded into its tab. */
export interface MarginFold {
  shown: InkLine[];
  folded: InkLine[];
}

/**
 * How far one side's notes reach past the column edge, in px (their line widths included): what the margin must have.
 * A note that runs back over the column (an arrow to a word) needs only its part outside.
 */
export function marginReach(lines: readonly InkLine[], columnWidth: number): number {
  return reachOf(lines, columnWidth).near;
}

/**
 * One side's notes: how far past their own column edge they reach (`near`), and how far past the other edge a note that
 * runs right across the column reaches into the far margin (`far`, review L6), both in px with line widths included.
 */
export function reachOf(lines: readonly InkLine[], columnWidth: number): { near: number; far: number } {
  const e = inkExtent(lines.map((l) => placeMargin(l, columnWidth)));
  if (!e) return { near: 0, far: 0 };
  const outLeft = Math.max(0, -e.minX);
  const outRight = Math.max(0, e.maxX - columnWidth);
  return lines[0]?.side === 'left' ? { near: outLeft, far: outRight } : { near: outRight, far: outLeft };
}

const other = (side: 'left' | 'right'): 'left' | 'right' => (side === 'left' ? 'right' : 'left');

/**
 * A block's margin notes, side by side: each side's notes together stand in the margin where they fit in it (and, for
 * a note that runs across the column, in the far margin too), else all of that side fold into the tab (a note is never
 * cut, and never half in a tab). A note folds only when it is wider than the margin: one written up to the view's edge
 * stays where she wrote it (review M2). `fold`: fold everything (a phone).
 */
export function foldMargin(lines: readonly InkLine[], room: MarginRoom, columnWidth: number, fold = false): MarginFold {
  const out: MarginFold = { shown: [], folded: [] };
  for (const side of ['left', 'right'] as const) {
    const mine = lines.filter((l) => l.side === side);
    if (!mine.length) continue;
    const r = reachOf(mine, columnWidth);
    const fits = !fold && r.near <= room[side] && r.far <= room[other(side)];
    out[fits ? 'shown' : 'folded'].push(...mine);
  }
  return out;
}

/**
 * A folded block opened with "Edit with the pen" (review M1): all its notes stand in place while the tools are out, each
 * side moved in just far enough to be on screen (its outer edge at the view's edge), so the eraser and the lasso meet
 * them where they are drawn. The lines keep their ids: what she erases is the note itself. Nothing is saved moved.
 */
export function unfoldMargin(lines: readonly InkLine[], room: MarginRoom, columnWidth: number): InkLine[] {
  const out: InkLine[] = [];
  for (const side of ['left', 'right'] as const) {
    const mine = lines.filter((l) => l.side === side);
    if (!mine.length) continue;
    const over = Math.max(0, reachOf(mine, columnWidth).near - Math.max(0, room[side]));
    const dx = side === 'left' ? over : -over;
    out.push(...(dx ? mine.map((l) => ({ ...l, points: l.points.map((p) => ({ x: p.x + dx, y: p.y })) })) : mine));
  }
  return out;
}

/**
 * The margin notes that stand in place now, by block: what the eraser and the lasso can meet. `editing`: the block
 * opened with "Edit with the pen", whose notes all stand in place (moved on screen) while the tools are out (M1).
 */
export function marginInPlace(margin: ReadonlyMap<string, readonly InkLine[]>, room: MarginRoom, columnWidth: number, fold: boolean, editing: string | null = null): Map<string, readonly InkLine[]> {
  const out = new Map<string, readonly InkLine[]>();
  for (const [block, lines] of margin) {
    const shown = block === editing ? unfoldMargin(lines, room, columnWidth) : foldMargin(lines, room, columnWidth, fold).shown;
    if (shown.length) out.set(block, shown);
  }
  return out;
}

/** The blocks with a folded note, in the note's order: the phone sheet's Next note goes through them (MarginPhoneOpen). */
export function foldedBlocks(margin: ReadonlyMap<string, readonly InkLine[]>, blocks: readonly Block[], room: MarginRoom, columnWidth: number, fold: boolean): string[] {
  return blocks.filter((b) => {
    const lines = margin.get(b.id);
    return !!lines && foldMargin(lines, room, columnWidth, fold).folded.length > 0;
  }).map((b) => b.id);
}

/** The block after `block` in `order`, round to the first; null when there is no other. */
export function nextFolded(order: readonly string[], block: string): string | null {
  if (order.length < 2) return null;
  const i = order.indexOf(block);
  return order[(i + 1) % order.length] ?? null;
}

/** Board words. */
export const MARGIN_NOTE_TITLE = 'Margin note';
export const MARGIN_HINT = 'Write anywhere, the margins too. A margin note sticks to the paragraph beside it.';
export const MARGIN_WEB_LABEL = 'Written on your tablet';
/** A margin note in place, for a screen reader (review L9): the hover label's words, said. */
export const MARGIN_IN_PLACE_LABEL = 'Your margin note. Written on your tablet';

/** Where a folded note is opened: a tablet held upright (MarginPortrait), another tablet frame, the web, or a phone (MarginPhoneOpen). */
export type FoldedWhere = 'upright' | 'tablet' | 'web' | 'phone';

/** The line under a folded note's ink: why it is folded and where it shows in the margin. `at`: when it was written. */
export function foldedLine(where: FoldedWhere, at?: string): string {
  switch (where) {
    case 'upright':
      return 'Written on this tablet held sideways. Turn it to see it in the margin.';
    case 'tablet':
      return 'Written on your tablet. It shows in the margin where there is room beside the column.';
    case 'web':
      return 'Written on your tablet. A wider window shows it in the margin.';
    case 'phone':
      return `Written on your tablet${at ? `, ${formatDayMonth(indiaToday(new Date(at)))}` : ''}. Phones show margin notes here; the pen writes margin notes on a tablet.`;
  }
}

/**
 * Which line an upright tablet shows (review L3): "Written on this tablet held sideways" only where every line was
 * written on a tablet of this platform (it is the same kind of tablet, which shows it in the margin on its side), else the
 * plain tablet line, which promises no turn.
 */
export function foldedWhereOf(where: FoldedWhere, lines: readonly InkLine[], platform: string): FoldedWhere {
  if (where !== 'upright') return where;
  return lines.length > 0 && lines.every((l) => l.frame.device === 'tablet' && l.frame.platform === platform) ? 'upright' : 'tablet';
}

/** The newest `at` of a note's lines (this visit's strokes have none). */
export const writtenAt = (lines: readonly InkLine[]): string | undefined => lines.map((l) => l.at).filter((a): a is string => !!a).sort().at(-1);

/** The paragraph's first words, quoted on the phone's sheet ("Diagnosis rests on the modified Duke criteria…"). */
export function blockWords(b: Block | undefined, max = 48): string | null {
  if (!b) return null;
  const text = b.type === 'text' ? plain(b.content) : b.type === 'heading' ? b.text : 'title' in b && typeof b.title === 'string' ? b.title : null;
  return text ? `“${firstWords(text, max)}”` : null;
}

/** The tab's name for a screen reader. */
export const tabName = (n: number): string => (n === 1 ? 'Your margin note, folded. Open it' : `Your ${n} margin notes, folded. Open them`);

/** Placed lines in their own box: where the box stands (px from the column's top left) and the lines moved into it. */
export function boxOf(placed: readonly PlacedLine[]): { left: number; top: number; width: number; height: number; lines: PlacedLine[] } | null {
  const e = inkExtent(placed);
  if (!e) return null;
  const left = Math.floor(e.minX);
  const top = Math.floor(e.minY);
  return {
    left,
    top,
    width: Math.ceil(e.maxX) - left,
    height: Math.ceil(e.maxY) - top,
    lines: placed.map((l) => ({ line: l.line, width: l.width, points: l.points.map((p) => ({ x: p.x - left, y: p.y - top })) })),
  };
}

/** The faint lines in a margin while the pen's tools are out (board Main): one every `RULE_GAP_PX`. */
export const RULE_GAP_PX = 27;

/** The rules in a window of the note (`ruledWindow`), in px from the window's top: every whole rule of the note in it. */
export function ruleYs(top: number, height: number, gap = RULE_GAP_PX): number[] {
  const out: number[] = [];
  for (let y = Math.max(gap, Math.ceil(top / gap) * gap); y < top + height; y += gap) out.push(y - top);
  return out;
}

/**
 * The margin's ruled strip beside the column on one side (board Main: 40 from the view's edge to 24 short of the
 * column), in px from the column's left; null where the margin is too narrow to write in.
 */
export const RULE_INSET = { edge: 40, column: 24, least: 48 } as const;
export function ruleStrip(side: 'left' | 'right', room: MarginRoom, columnWidth: number): { left: number; width: number } | null {
  const width = room[side] - RULE_INSET.edge - RULE_INSET.column;
  if (width < RULE_INSET.least) return null;
  return { left: side === 'left' ? -room.left + RULE_INSET.edge : columnWidth + RULE_INSET.column, width };
}

/** Whether either margin is wide enough to write in (a ruled strip): the hint under the bar promises margins only then (L12). */
export const marginsToWrite = (room: MarginRoom, columnWidth: number): boolean => !!ruleStrip('left', room, columnWidth) || !!ruleStrip('right', room, columnWidth);

/**
 * The ruled window (H1): rules are drawn only round what is on screen, one strip per side for the whole note, never one
 * per block. `y`: the note's scroll offset, `height`: its view's height. The window starts at least half a view above the
 * screen and ends at least half a view below it, on a whole rule (so a line never moves when the window does), and moves
 * on in steps of half a view, so a scroll redraws it a few times a screen and not on every frame.
 */
export function ruledWindow(y: number, height: number, gap = RULE_GAP_PX): { top: number; height: number } | null {
  if (height <= 0) return null;
  const step = Math.max(gap, Math.round(height / 2 / gap) * gap);
  const top = Math.max(0, Math.floor((y - height / 2) / step) * step);
  return { top, height: Math.ceil((height * 2 + step) / gap) * gap };
}
