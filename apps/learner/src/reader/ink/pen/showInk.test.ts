import { describe, expect, it } from 'vitest';
import { PEN_START, penMode, type PenAct } from './mode';
import { penDown, shownAfter, type InkEvent } from './showInk';

/**
 * Narrative (R1-170 review H1, M3, L8): a doctor writing on her tablet held sideways opens My marks beside the note,
 * with the pen tools still open, and hides her ink. It stays hidden while the tools are open, whatever she does with
 * them, until her pen touches the note again. If she last held the eraser, that touch only brings her ink back: the
 * next one erases what she can now see.
 */
describe('"Show my ink" and the pen', () => {
  it('stays off with the tools open until a pen touch (H1)', () => {
    let mode = penMode(PEN_START, { kind: 'penTouched' });
    let shown = true;
    expect(mode.open).toBe(true);

    shown = shownAfter(shown, { kind: 'switch', on: false });
    expect(shown).toBe(false);

    // The tools stay open and change: never a reason to show the ink.
    const acts: PenAct[] = [{ kind: 'tool', tool: 'highlighter' }, { kind: 'colour', colour: 'blue' }, { kind: 'tool', tool: 'eraser' }];
    for (const a of acts) {
      mode = penMode(mode, a);
      shown = shownAfter(shown, { kind: 'tools' });
      expect(mode.open).toBe(true);
      expect(shown).toBe(false);
    }
    // "Draw with a finger" turned off: still hidden.
    shown = shownAfter(shown, { kind: 'finger', on: false });
    expect(shown).toBe(false);

    // Her pen touches the note: the ink is back.
    const down = penDown(mode.tool, !shown);
    expect(down.show).toBe(true);
    shown = shownAfter(shown, { kind: 'touch' });
    expect(shown).toBe(true);
  });

  it('"Draw with a finger" turned on shows it; turned off leaves it as it was', () => {
    const ev = (on: boolean): InkEvent => ({ kind: 'finger', on });
    expect(shownAfter(false, ev(true))).toBe(true);
    expect(shownAfter(false, ev(false))).toBe(false);
    expect(shownAfter(true, ev(false))).toBe(true);
  });

  it('with the ink hidden, an eraser or lasso touch only shows it; the pen and highlighter write at once (M3)', () => {
    expect(penDown('eraser', true)).toEqual({ show: true, start: false });
    expect(penDown('lasso', true)).toEqual({ show: true, start: false });
    expect(penDown('pen', true)).toEqual({ show: true, start: true });
    expect(penDown('highlighter', true)).toEqual({ show: true, start: true });
  });

  it('with the ink shown, every touch draws and nothing is turned on', () => {
    for (const tool of ['pen', 'highlighter', 'eraser', 'lasso'] as const) expect(penDown(tool, false)).toEqual({ show: false, start: true });
  });
});
