import type { Block, Span } from '@skillrx/contracts';
import { fitsAsWritten, placeLine, placeMargin, writtenWidth, type InkHere, type InkLine, type PlacedLine } from '../ink/engine';
import { cropFrame, pageText, sameLayout, type PageText } from './inkCrop';

type Picture = Extract<Block, { type: 'image' | 'labelled-image' }>;

/**
 * How an ink row shows (R1-178, boards MarksInk; review M3, L2, L7):
 * - `picture`: the picture cropped round her ink;
 * - `crop`: the paragraph's words laid out again with her ink on them (`margin`: its first lines with the note beside);
 * - `alone`: her ink alone, as written, fitted to the row (a list, a table, a block the note no longer has, or words
 *   this device would not lay out as she saw them).
 * `rest`: her ink on the block that the crop or picture does not draw (another page, another device), shown alone
 * under it rather than dropped. A changed row (ink on an earlier version) is dimmed whichever it is.
 */
export type InkRowView =
  | { kind: 'picture'; block: Picture; lines: InkLine[]; rest: InkLine[] }
  | { kind: 'crop'; margin: boolean; spans: readonly Span[]; page: PageText; asPage: boolean; strokes: PlacedLine[]; rest: InkLine[] }
  | { kind: 'alone'; rest: InkLine[] };

/**
 * Whether this device lays the words of `frame` out as she saw them: the reader's own as-written test (`fitsAsWritten`:
 * the platform, the typography version and the text scale), at the width she wrote at, since the crop lays the words
 * out at that width whatever the column is now. Where it does not (the web, her other device, another text size), the
 * reader would show the ink in a card, never over these words, and so does My marks (review M3).
 */
export const laysOutAsWritten = (frame: InkLine['frame'], block: string, here: InkHere): boolean => fitsAsWritten(frame, block, { ...here, columnWidth: frame.width }, writtenWidth(frame, block));

/** The row's view of her ink `mine` on block `b` (undefined: the note no longer has it). Null with no ink. Pure. */
export function inkRowView(mine: readonly InkLine[], b: Block | undefined, margin: boolean, here: InkHere, phoneColumn: (width: number) => boolean): InkRowView | null {
  if (!mine.length) return null;
  const alone: InkRowView = { kind: 'alone', rest: [...mine] };
  if (b && (b.type === 'image' || b.type === 'labelled-image') && !margin) {
    const box = mine.filter((l) => l.space === 'box');
    return box.length ? { kind: 'picture', block: b, lines: box, rest: mine.filter((l) => l.space !== 'box') } : alone;
  }
  if (b?.type !== 'text') return alone;
  if (margin) {
    const frame = cropFrame(mine);
    if (!frame) return alone;
    const strokes = mine.map((l) => placeMargin(l, l.frame.width));
    return { kind: 'crop', margin, spans: b.content, page: pageText(frame, b.id, phoneColumn), asPage: laysOutAsWritten(frame, b.id, here), strokes, rest: [] };
  }
  const ours = mine.filter((l) => l.space === 'px' && laysOutAsWritten(l.frame, l.block, here));
  const frame = cropFrame(ours);
  if (!frame) return alone;
  const on = sameLayout(ours, frame, b.id, phoneColumn);
  const drawn = new Set(on);
  const strokes = on.map((l) => placeLine(l, { width: 0, height: 0 }));
  return { kind: 'crop', margin, spans: b.content, page: pageText(frame, b.id, phoneColumn), asPage: true, strokes, rest: mine.filter((l) => !drawn.has(l)) };
}
