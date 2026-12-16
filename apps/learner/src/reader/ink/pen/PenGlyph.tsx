import { memo } from 'react';
import { InkPainter } from '../InkPainter';

export type GlyphKind = 'pen' | 'highlighter' | 'eraser' | 'lasso' | 'undo' | 'redo';

/** Line drawings in a 20 px box (boards PenTablet, PenPhone): drawn by the ink painter, as the app has no icon font. */
const GLYPHS: Record<GlyphKind, readonly (readonly [string, number])[]> = {
  pen: [
    ['M4 16L4.6 12.6L13 4.2Q14 3.2 15 4.2L15.8 5Q16.8 6 15.8 7L7.4 15.4Z', 1.6],
    ['M11.6 5.6L14.4 8.4', 1.6],
  ],
  highlighter: [
    ['M6 13.5L10 3.5L14 13.5M7.6 10H12.4', 1.6],
    ['M4 17H16', 2.2],
  ],
  eraser: [
    ['M8 15.5L4.2 11.7Q3.4 10.9 4.2 10.1L10.6 3.7Q11.4 2.9 12.2 3.7L16 7.5Q16.8 8.3 16 9.1L9.6 15.5Z', 1.6],
    ['M7.2 7.1L12.6 12.5', 1.6],
    ['M5 17.5H15', 1.6],
  ],
  lasso: [
    ['M10 3.5C5.6 3.5 3 5.8 3 8.5C3 11.2 5.6 13.2 10 13.2C14.4 13.2 17 11.2 17 8.5C17 5.8 14.4 3.5 10 3.5Z', 1.6],
    ['M7.4 12.8Q6.2 15 7.8 16Q9.2 16.9 8.2 18.5', 1.6],
  ],
  undo: [
    ['M7.5 4.5L4 8L7.5 11.5', 1.7],
    ['M4 8H12Q16.5 8 16.5 12Q16.5 16 12 16H9', 1.7],
  ],
  redo: [
    ['M12.5 4.5L16 8L12.5 11.5', 1.7],
    ['M16 8H8Q3.5 8 3.5 12Q3.5 16 8 16H11', 1.7],
  ],
};

/**
 * One of the pen bar's drawings, in `colour`. Decorative: its button's name says what it does. Memoised (R1-167 device
 * check): the bar redraws at every stroke (Undo and Redo follow it), and a glyph only when its tool or colour changes.
 * The colour dots are plain views; six small canvases a bar is the cost of the glyphs, drawn once each while it is open.
 */
export const PenGlyph = memo(function PenGlyph({ kind, colour }: { kind: GlyphKind; colour: string }) {
  return <InkPainter lines={GLYPHS[kind].map(([d, width], i) => ({ key: `${kind}${i}`, d, colour, width, highlighter: false }))} width={20} height={20} />;
});
