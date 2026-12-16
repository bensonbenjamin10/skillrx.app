import { describe, expect, it } from 'vitest';
import { nearHover, pointerOf } from './input';
import { PEN_START, penHint, penMode } from './mode';
import { toolOf } from './toolPort';

describe('pen or finger, per pointer (H1)', () => {
  const hover = { at: { x: 100, y: 100 }, t: 1000 };

  it('the first pointer is what Gesture Handler reports', () => {
    expect(pointerOf('stylus', false, false)).toBe('stylus');
    expect(pointerOf('touch', false, false)).toBe('touch');
    expect(pointerOf('other', false, false)).toBe('other');
  });

  it('without the device’s answer, a pointer landing right where the pen just hovered is the pen', () => {
    expect(nearHover(hover, { x: 108, y: 110 }, 1150)).toBe(true);
    expect(pointerOf('touch', false, true)).toBe('stylus');
    expect(pointerOf('touch', false, true, 'unknown')).toBe('stylus');
  });

  it('a little way off, or a moment later, is not (a finger tapping where the pen was: the device check)', () => {
    expect(nearHover(hover, { x: 120, y: 130 }, 1100)).toBe(false);
    expect(nearHover(hover, { x: 200, y: 100 }, 1100)).toBe(false);
    expect(nearHover(hover, { x: 100, y: 100 }, 1300)).toBe(false);
    expect(nearHover(null, { x: 100, y: 100 }, 1000)).toBe(false);
  });

  it('there is one pen: a pointer landing while it is down is a finger', () => {
    expect(pointerOf('stylus', true, false)).toBe('touch');
    expect(pointerOf('touch', true, true)).toBe('touch');
  });
});

describe('the device says what touched (Android, per pointer)', () => {
  it('a finger is a finger, even right where the pen hovered and reported as the pen', () => {
    expect(pointerOf('touch', false, true, 'finger')).toBe('touch');
    expect(pointerOf('stylus', false, true, 'finger')).toBe('touch');
  });

  it('a palm is a palm, whatever is reported or wherever it lands', () => {
    expect(pointerOf('stylus', false, true, 'palm')).toBe('palm');
    expect(pointerOf('touch', true, false, 'palm')).toBe('palm');
  });

  it('the pen is the pen, reported as the finger under a resting palm; its eraser end too', () => {
    expect(pointerOf('touch', false, false, 'stylus')).toBe('stylus');
    expect(pointerOf('touch', false, false, 'eraser')).toBe('stylus');
  });

  it('a mouse is a mouse', () => expect(pointerOf('touch', false, true, 'mouse')).toBe('other'));

  it('an answer the device does not name is unknown', () => {
    expect(toolOf('stylus')).toBe('stylus');
    expect(toolOf('thumb')).toBe('unknown');
    expect(toolOf(undefined)).toBe('unknown');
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
