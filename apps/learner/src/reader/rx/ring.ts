import { radius, type } from '@skillrx/tokens';

/**
 * Where Rx's ring sits round a whole thing (boards RxBlockRowPhone, RxBlockTablePhone, RxBlockRowTablet,
 * RxBlockListWeb, RxBlockStates). The ring is a 2 px line: 3 px outside a block that has its own edge (a card, a
 * table's frame, a picture, a box), with the block's radius plus 5; 6 px outside a block that is only text (a list, a
 * pearl on its rule), radius 14. The number sits on the ring's line: beside the block's first line of text where the
 * block has its own padding, on the top left corner where its content starts at its edge. Pure.
 */

/** The ring's line. */
export const RING_LINE = 2;
const EDGED = 3;
const TEXT = 6;
/** The clear space under every block of the note (`BlockView`): the gap to the block above. */
export const BLOCK_SPACE = 14;

/**
 * The clear space above a block inside a ring whose number sits on its top corner: what the ring wants, but never so
 * much that the number touches the block above (the gap to it less 8), and never under 2.
 */
export const clearAbove = (want: number, gapAbove = BLOCK_SPACE): number => Math.max(2, Math.min(want, gapAbove - 8));

export interface RingShape {
  /** The ring's outer edges, from the edges of the view it is laid out in (negative: outside it). `height` in place of `bottom` for a row of a real table. */
  box: { top: number; left: number; right: number; bottom?: number; height?: number };
  radius: number;
  /** The number's centre, down from the ring's outer top: half the line (the corner), or the middle of the block's first line. */
  numberY: number;
  /** The number's centre, in from the ring's outer left, where it is not on the ring's own line (a table that runs on sideways). */
  numberX?: number;
  /** How far under the ring's outer top the block itself starts: Rx brings the block's top under the bar, not the ring's. */
  lead: number;
}

interface Around {
  /** Clear space between the block's edge and the ring's line. */
  gap: number;
  /** Clear space on top, where it differs (a table's title line). */
  top?: number;
  radius: number;
  /** Clear space at its sides, where it differs. */
  side?: number;
  /** The number's centre, in from the ring's outer left, where the ring's own line is too near the screen's edge. */
  numberX?: number;
  /** The block's own border, when the ring is laid out inside it (a child of the block's own view). */
  border?: number;
  /** The middle of the block's first line of text, down from the block's outer top: the number sits beside it. Without it, the corner. */
  firstLine?: number;
}

/** The ring round a block. */
export function ringAround({ gap, top = gap, side = gap, radius: r, border = 0, firstLine, numberX }: Around): RingShape {
  const out = (clear: number) => -(clear + RING_LINE + border);
  return { box: { top: out(top), left: out(side), right: out(side), bottom: out(gap) }, radius: r, ...(numberX === undefined ? {} : { numberX }), numberY: firstLine === undefined ? RING_LINE / 2 : top + RING_LINE + firstLine, lead: top + RING_LINE };
}

/** The ring round a card or a box with its own edge, of corner radius `r`. */
export const ringOfBox = (r: number, firstLine?: number, border = 0): RingShape => ringAround({ gap: EDGED, radius: r + 5, firstLine, border });

/**
 * What runs past the words by `past` (a question's band, a phone's table; the gutter on a phone): the ring clears its
 * sides on tablet and web, and on a phone stands 4 px in from the screen's edge, its number on the top corner, clear
 * of the first words and whole on the screen, a kept place's disc too.
 */
const wide = (past: number, phone: boolean) => (phone ? { side: past - 4 - RING_LINE, numberX: past / 2 } : { side: past + EDGED });

/** The ring round a whole table and its title line: it clears the title on top (10 px where the block above leaves room), so the corner number sits above it. `past`: a phone's table of rows runs that far past the words. */
export const ringOfTable = (titled: boolean, past = 0): RingShape => ringAround({ gap: EDGED, top: titled ? clearAbove(10) : EDGED, radius: radius.md + 5, ...(past ? wide(past, true) : null) });

/** A table's row on a phone runs from edge to edge between its lines: the ring stands inside it, on the lines, its number on the top corner. */
export const ringOfBand: RingShape = { box: { top: 0, left: 4, right: 4, bottom: 0 }, radius: 6, numberY: RING_LINE / 2, numberX: 10, lead: 0 };

/**
 * A row of a real table (tablet, web). The ring is laid out over the table's frame: its top and bottom sit on the
 * row's own lines and its sides 3 px outside the frame; radius 6. `y`, `height`: the row inside the frame's 1 px edge
 * (the line above it is the last pixel of the row before; its own line is its last pixel, or the frame's edge for the
 * last row). A table that runs on sideways: the ring is cut at the frame, its sides on the frame's own edge, and the
 * number stands 4 px outside the frame, clear of the row's name.
 */
export function ringOfRow({ y, height, last, runsOn, pad, nameLine }: { y: number; height: number; last: boolean; runsOn: boolean; pad: number; nameLine: number }): RingShape {
  const side = runsOn ? 0 : -(EDGED + RING_LINE);
  return { box: { top: y, left: side, right: side, height: height + (last ? 2 : 1) }, radius: 6, numberY: 1 + pad + nameLine / 2, ...(runsOn ? { numberX: -4 } : {}), lead: 0 };
}

/**
 * The ring of a block whose own view fills the note's column, drawn round that view (`BlockView`): where its first
 * line is follows each view's own padding (`Callout`, `ListView`, `CaseView`, `AlgorithmView`, `QuestionCard`,
 * `LessonCard`). Null: the block is words when marked whole (a paragraph, a heading), or it draws its own ring (a
 * table, a picture, a video). `scale`: the doctor's text size (line heights follow it). `phone`: a
 * question's band runs to the screen's edges there.
 */
export function ringOfBlock(blockType: string, scale: number, phone = false): RingShape | null {
  const mid = (line: number) => (line * scale) / 2;
  switch (blockType) {
    case 'list':
    case 'pearl':
    case 'mnemonic':
      return ringAround({ gap: TEXT, radius: 14 });
    case 'trap':
    case 'india':
      return ringOfBox(radius.md, 11 + mid(type.caption.line));
    case 'summary':
      return ringOfBox(radius.md, 1 + 14 + mid(type.small.line));
    case 'case':
      return ringOfBox(radius.lg, 1 + 16 + mid(type.small.line));
    case 'algorithm':
      return ringOfBox(radius.lg, 1 + 16 + mid(type.label.line));
    case 'question':
      return ringAround({ gap: EDGED, radius: phone ? 14 : radius.lg + 5, firstLine: phone ? undefined : 14 + mid(type.small.line), ...wide(20, phone) });
    case 'active-lesson':
      return ringOfBox(radius.xl, 1 + 16 + mid(type.small.line));
    default:
      return null;
  }
}
