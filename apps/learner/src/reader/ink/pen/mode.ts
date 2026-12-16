import type { HighlightColour } from '@skillrx/contracts';
import { type } from '@skillrx/tokens';

/**
 * The pen's tools and how they open and close (boards PenTablet, PenPhone, PenPortrait, PenStates). Pure: the reader
 * holds one `PenMode` and changes it with `penMode`. The lasso (R1-169, boards PenLasso*) circles ink or marks to act on.
 */
export type PenTool = 'pen' | 'highlighter' | 'eraser' | 'lasso';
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
  /**
   * A pen touched the note: the tools open by themselves (PenStates, "The first time a pen touches the note"). `at`: where
   * it came down, in the note's scroll content (y): the bar then keeps the words under her pen still (R1-176 review H1).
   * Without it ("Edit with the pen" on a margin note's card), the tools opened from a button.
   */
  | { kind: 'penTouched'; at?: number }
  /** The Aa menu's "Draw with a finger": on opens the tools; off, like Done, closes them and a finger scrolls again. */
  | { kind: 'finger'; on: boolean }
  | { kind: 'tool'; tool: PenTool }
  /** A colour is the pen's: picking one with the highlighter or the eraser in hand takes the pen up again. */
  | { kind: 'colour'; colour: PenColour }
  | { kind: 'done' }
  /** A pen was used on this tablet (board PenTouch): "Draw with a finger" turns off; the tools stay as they are. */
  | { kind: 'penUsed' };

export function penMode(m: PenMode, a: PenAct): PenMode {
  switch (a.kind) {
    case 'penTouched':
      return m.open ? m : { ...m, open: true };
    case 'finger':
      return a.on ? { ...m, open: true, finger: true } : { ...m, open: false, finger: false, tool: putAway(m.tool) };
    case 'tool':
      return { ...m, tool: a.tool };
    case 'colour':
      return { ...m, colour: a.colour, tool: 'pen' };
    case 'done':
      return { ...m, open: false, finger: false, tool: putAway(m.tool) };
    case 'penUsed':
      return m.finger ? { ...m, finger: false } : m;
  }
}

/** The lasso is put down with the tools: the next pen touch writes (PenStates, "The first time a pen touches the note"). */
const putAway = (tool: PenTool): PenTool => (tool === 'lasso' ? 'pen' : tool);

/** What the phone's bar says about how it works (PenStates, PenPhone). */
export const penHint = (m: Pick<PenMode, 'finger'> & { tool?: PenTool }): string => (m.tool === 'lasso' ? 'Circle ink or marks to act on' : m.finger ? 'One finger draws, two scroll' : 'A pen writes, a finger scrolls');

/** What one eraser sweep says (PenStates, "Eraser: whole strokes"), with Undo. */
export const erasedWords = (n: number): string => (n === 1 ? '1 stroke erased.' : `${n} strokes erased.`);

/** The Aa row's line under "Draw with a finger" (boards AaMenuTablet, AaMenuPhone, PenTouch). */
export const FINGER_HINT = 'One finger draws, two scroll';
export const FINGER_OFF_HERE = 'Off on this tablet: a pen has been used here. Turn on to draw without one.';

/**
 * What the Aa row says (board PenTouch, "Reader settings (Aa), on a tablet"): on a tablet where a pen has been used, the
 * switch is off and says why, until she turns it on. A phone, or a tablet that has never seen a pen, says how it works.
 */
export const fingerLine = (a: { tablet: boolean; penSeen: boolean; on: boolean }): string => (a.tablet && a.penSeen && !a.on ? FINGER_OFF_HERE : FINGER_HINT);

/** Said once a session when a pen turns "Draw with a finger" off (review L1): the switch never flips without a word. */
export const FINGER_OFF_SAID = 'Draw with a finger is off: a pen is in use.';

/** What a pen's use says about the finger switch: the line when it turns it off, null when it was off already. */
export const fingerOffSaid = (m: Pick<PenMode, 'finger'>): string | null => (m.finger ? FINGER_OFF_SAID : null);

/** What is kept clear above where her pen came down: one line of the note on a tablet (her stroke rises from it). */
export const PEN_CLEAR = type.noteLarge.line;

/**
 * How much of the note's view, from its top, may go under the pen's bar as it docks (`ReaderScreen`'s `topRoom`; R1-176
 * review H1). Opened by a pen on the note, at `at` in the scroll content with the note scrolled to `scrolled`: what was
 * above her pen, less a line, so the words under her pen stay still and her stroke stays in view. Opened from a button
 * (`at` absent: "Draw with a finger", "Edit with the pen"): 0, the note is pushed down and nothing goes under the bar.
 */
export const roomAbovePen = (at: number | undefined, scrolled: number): number => (at === undefined ? 0 : Math.max(0, at - scrolled - PEN_CLEAR));

/** Whether this act opens the tools that are closed now. */
export const opensTools = (m: Pick<PenMode, 'open'>, a: PenAct): boolean => !m.open && (a.kind === 'penTouched' || (a.kind === 'finger' && a.on));
