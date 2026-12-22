import { describe, expect, it } from 'vitest';
import { PEN_START, penButton, penMode } from './mode';

describe('the bar’s Pen button on a tablet', () => {
  it('where a pen has been used: the tools open for it, and a finger still scrolls', () => {
    expect(penMode(PEN_START, penButton(true))).toMatchObject({ open: true, finger: false });
  });
  it('where none has: a finger draws, until the first pen touches the note', () => {
    const m = penMode(PEN_START, penButton(false));
    expect(m).toMatchObject({ open: true, finger: true });
    expect(penMode(m, { kind: 'penUsed' })).toMatchObject({ open: true, finger: false });
  });
});
