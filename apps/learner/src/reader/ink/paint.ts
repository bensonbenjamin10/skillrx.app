import type { ReaderTheme } from '@skillrx/tokens';
import type { HighlightColour } from '@skillrx/contracts';
import { inkPath, type PlacedLine } from './engine';

/** One line as a painter draws it: its path, colour and width in px, in the painter's own box. */
export interface PaintLine {
  key: string;
  d: string;
  colour: string;
  width: number;
  /** A highlighter stroke is see-through, so the words under it still read. */
  highlighter: boolean;
}

/** What both painters take: lines in a box of this size, drawn with this opacity (dimmed ink is fainter). */
export interface InkPainterProps {
  lines: readonly PaintLine[];
  width: number;
  height: number;
  opacity?: number;
}

/** How see-through a highlighter stroke is. */
export const HIGHLIGHTER_OPACITY = 0.4;
/** Ink whose section changed since it was written (board PenStates, "The section changed after you wrote on it"). */
export const DIMMED_OPACITY = 0.45;

/** The pen's colours in the reading theme; the highlighter's yellow is the kept tab's (a kept highlight's own yellow). */
export function inkColour(t: ReaderTheme, colour: HighlightColour): string {
  switch (colour) {
    case 'ink':
      return t.penInk;
    case 'red':
      return t.penRed;
    case 'blue':
      return t.penBlue;
    case 'yellow':
      return t.keptTab;
  }
}

/** Placed lines as the painters draw them. */
export const paintLines = (lines: readonly PlacedLine[], t: ReaderTheme): PaintLine[] =>
  lines.map((l) => ({ key: l.line.id, d: inkPath(l.points), colour: inkColour(t, l.line.colour), width: Math.max(0.5, l.width), highlighter: l.line.tool === 'highlighter' }));
