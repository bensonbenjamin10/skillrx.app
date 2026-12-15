import { describe, expect, it } from 'vitest';
import { firstTouch, whileWaiting } from './input';
import { PEN_START, penHint, penMode } from './mode';

describe('pen or finger', () => {
  const closed = { open: false, finger: false };
  const open = { open: true, finger: false };
  const finger = { open: true, finger: true };

  it('a pen always writes: at once with the tools open, after a little movement with them closed (a tap still presses)', () => {
    expect(firstTouch(open, 'stylus', 1)).toBe('draw');
    expect(firstTouch(closed, 'stylus', 1)).toBe('wait');
    expect(whileWaiting('stylus', 1, 1)).toBe('wait');
    expect(whileWaiting('stylus', 2, 1)).toBe('draw');
  });

  it('a finger scrolls, unless Draw with a finger is on', () => {
    expect(firstTouch(closed, 'touch', 1)).toBe('pass');
    expect(firstTouch(open, 'touch', 1)).toBe('pass');
    expect(firstTouch(finger, 'touch', 1)).toBe('wait');
    expect(whileWaiting('touch', 3, 1)).toBe('wait');
    expect(whileWaiting('touch', 4, 1)).toBe('draw');
  });

  it('two fingers scroll, even with Draw with a finger on', () => {
    expect(firstTouch(finger, 'touch', 2)).toBe('pass');
    expect(whileWaiting('touch', 0, 2)).toBe('pass');
    expect(whileWaiting('touch', 10, 2)).toBe('pass');
  });

  it('a mouse never writes', () => expect(firstTouch(finger, 'other', 1)).toBe('pass'));
});

describe('the tools', () => {
  it('open when a pen touches, and Done closes them', () => {
    const m = penMode(PEN_START, { kind: 'penTouched' });
    expect(m.open).toBe(true);
    expect(penHint(m)).toBe('A pen writes, a finger scrolls');
    expect(penMode(m, { kind: 'done' }).open).toBe(false);
  });

  it('Draw with a finger opens them; off, or Done, and a finger scrolls again', () => {
    const on = penMode(PEN_START, { kind: 'finger', on: true });
    expect(on).toMatchObject({ open: true, finger: true });
    expect(penHint(on)).toBe('One finger draws, two scroll');
    expect(penMode(on, { kind: 'finger', on: false })).toMatchObject({ open: false, finger: false });
    expect(penMode(on, { kind: 'done' })).toMatchObject({ open: false, finger: false });
  });

  it('a colour takes the pen up again', () => {
    const erasing = penMode(PEN_START, { kind: 'tool', tool: 'eraser' });
    expect(penMode(erasing, { kind: 'colour', colour: 'blue' })).toMatchObject({ tool: 'pen', colour: 'blue' });
  });
});
