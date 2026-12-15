import type { HighlightColour } from '@skillrx/contracts';

/**
 * The pen's tools and how they open and close (boards PenTablet, PenPhone, PenPortrait, PenStates). Pure: the reader
 * holds one `PenMode` and changes it with `penMode`. The lasso on the boards is part 4 (R1-169): it is not drawn until
 * it does something.
 */
export type PenTool = 'pen' | 'highlighter' | 'eraser';
/** The pen's three colours (tokens `penInk`, `penRed`, `penBlue`); the highlighter is always yellow (`penHighlighter`). */
export type PenColour = Extract<HighlightColour, 'ink' | 'red' | 'blue'>;
export const PEN_COLOURS: readonly PenColour[] = ['ink', 'red', 'blue'];

export interface PenMode {
  /** The tools are open: the bar shows and the note is written on. */
  open: boolean;
  /** "Draw with a finger" (Aa menu): one finger draws and two scroll, and links wait until Done. */
  finger: boolean;
  tool: PenTool;
  colour: PenColour;
}

/** Closed, with the pen and the red the first-touch board shows. */
export const PEN_START: PenMode = { open: false, finger: false, tool: 'pen', colour: 'red' };

export type PenAct =
  /** A pen touched the note: the tools open by themselves (PenStates, "The first time a pen touches the note"). */
  | { kind: 'penTouched' }
  /** The Aa menu's "Draw with a finger": on opens the tools; off, like Done, closes them and a finger scrolls again. */
  | { kind: 'finger'; on: boolean }
  | { kind: 'tool'; tool: PenTool }
  /** A colour is the pen's: picking one with the highlighter or the eraser in hand takes the pen up again. */
  | { kind: 'colour'; colour: PenColour }
  | { kind: 'done' };

export function penMode(m: PenMode, a: PenAct): PenMode {
  switch (a.kind) {
    case 'penTouched':
      return m.open ? m : { ...m, open: true };
    case 'finger':
      return a.on ? { ...m, open: true, finger: true } : { ...m, open: false, finger: false };
    case 'tool':
      return { ...m, tool: a.tool };
    case 'colour':
      return { ...m, colour: a.colour, tool: 'pen' };
    case 'done':
      return { ...m, open: false, finger: false };
  }
}

/** What the phone's bar says about how it works (PenStates, PenPhone). */
export const penHint = (m: Pick<PenMode, 'finger'>): string => (m.finger ? 'One finger draws, two scroll' : 'A pen writes, a finger scrolls');

/** What one eraser sweep says (PenStates, "Eraser: whole strokes"), with Undo. */
export const erasedWords = (n: number): string => (n === 1 ? '1 stroke erased.' : `${n} strokes erased.`);
