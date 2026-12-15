import { describe, expect, it } from 'vitest';
import { nearHover, pointerOf } from './input';
import { PEN_START, penHint, penMode } from './mode';

describe('pen or finger, per pointer (H1)', () => {
  const hover = { at: { x: 100, y: 100 }, t: 1000 };

  it('the first pointer is what Gesture Handler reports', () => {
    expect(pointerOf('stylus', false, false)).toBe('stylus');
    expect(pointerOf('touch', false, false)).toBe('touch');
    expect(pointerOf('other', false, false)).toBe('other');
  });

  it('a pointer landing where the pen just hovered is the pen, whatever is reported', () => {
    expect(nearHover(hover, { x: 120, y: 130 }, 1200)).toBe(true);
    expect(pointerOf('touch', false, true)).toBe('stylus');
  });

  it('far from the hover, or long after it, is not', () => {
    expect(nearHover(hover, { x: 200, y: 100 }, 1100)).toBe(false);
    expect(nearHover(hover, { x: 100, y: 100 }, 1600)).toBe(false);
    expect(nearHover(null, { x: 100, y: 100 }, 1000)).toBe(false);
  });

  it('there is one pen: a pointer landing while it is down is a finger', () => {
    expect(pointerOf('stylus', true, false)).toBe('touch');
    expect(pointerOf('touch', true, true)).toBe('touch');
  });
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
