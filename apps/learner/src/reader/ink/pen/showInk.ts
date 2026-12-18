import type { PenTool } from './mode';

/**
 * "Show my ink" and the pen (R1-170; board PenStates "Ink hidden"). Pure: what the reader does with her switch when the
 * pen meets the note. Only an event turns her ink on again: a pen touching the note, or "Draw with a finger" turned on.
 * The tools being open is a state, not an event: with them open she can still turn the ink off, and it stays off until
 * the next touch (review H1).
 */
export type InkEvent =
  /** She turned "Show my ink" on or off in My marks. */
  | { kind: 'switch'; on: boolean }
  /** A pen (or her finger, with "Draw with a finger") came down on the note. */
  | { kind: 'touch' }
  /** "Draw with a finger" in the Aa menu. */
  | { kind: 'finger'; on: boolean }
  /** The tools opened, closed, or changed tool or colour: never the ink's business. */
  | { kind: 'tools' };

/** Whether her ink is shown after `e`. */
export function shownAfter(shown: boolean, e: InkEvent): boolean {
  switch (e.kind) {
    case 'switch':
      return e.on;
    case 'touch':
      return true;
    case 'finger':
      return e.on || shown;
    case 'tools':
      return shown;
  }
}

/**
 * A touch-down on the note. `show`: her ink comes back. `start`: the touch draws. The pen and the highlighter write
 * new ink, so they draw at once. The eraser and the lasso act on ink she could not see as she put the pen down, and
 * what they would meet is not on the page yet: that touch only shows the ink, and the next one erases or loops it
 * (review M3: never a sweep that meets nothing).
 */
export function penDown(tool: PenTool, inkOff: boolean): { show: boolean; start: boolean } {
  if (!inkOff) return { show: false, start: true };
  return { show: true, start: tool === 'pen' || tool === 'highlighter' };
}
