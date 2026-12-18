import { describe, expect, it } from 'vitest';
import { HOVER_HOLD_MS, HOVER_NEAR_MS, nearHover, penHovering, pointerOf, restsAt, STRAY_DOT_PX, strayDot } from './input';
import { FINGER_HINT, FINGER_OFF_HERE, FINGER_OFF_SAID, fingerLine, fingerOffSaid, PEN_START, penHint, penMode } from './mode';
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

describe('PenTouch (R1-173): hovering, when unsure, stray dots, and the finger switch', () => {
  const hover = { at: { x: 100, y: 100 }, t: 1000 };

  it('the pen hovers while its hover has begun, has not ended, and was heard of a moment ago', () => {
    expect(penHovering(hover, true, 1000 + HOVER_HOLD_MS)).toBe(true);
    expect(penHovering(hover, true, 1001 + HOVER_HOLD_MS)).toBe(false);
    expect(penHovering(hover, false, 1100)).toBe(false);
    expect(penHovering(null, true, 1100)).toBe(false);
  });

  it('when unsure, scroll: without the device, a pointer reported as the pen is the pen only alone or at the hover', () => {
    expect(pointerOf('stylus', false, false, 'unknown', true)).toBe('stylus');
    expect(pointerOf('stylus', false, false, 'unknown', false)).toBe('touch');
    expect(pointerOf('stylus', false, true, 'unknown', false)).toBe('stylus');
    // The device's answer is never second-guessed: the pen beside a palm is the pen.
    expect(pointerOf('touch', false, false, 'stylus', false)).toBe('stylus');
    // Nothing else is ever the pen.
    for (const reported of ['touch', 'other'] as const) for (const alone of [true, false]) expect(pointerOf(reported, false, false, 'unknown', alone)).not.toBe('stylus');
    for (const tool of ['finger', 'palm', 'mouse'] as const) for (const reported of ['stylus', 'touch', 'other'] as const) expect(pointerOf(reported, false, true, tool, true)).not.toBe('stylus');
  });

  it('a touch starting while the pen hovers rests, except where the pen hovered: that is the pen landing, whose tap presses (review M2)', () => {
    expect(restsAt(hover, true, { x: 400, y: 600 }, 1100)).toBe(true);
    expect(restsAt(hover, true, { x: 104, y: 98 }, 1100)).toBe(false);
    expect(restsAt(hover, true, { x: 100, y: 100 }, 1000 + HOVER_NEAR_MS)).toBe(false);
    // Past the near window the hover still holds, and a touch even at the old spot is a resting hand.
    expect(restsAt(hover, true, { x: 100, y: 100 }, 1001 + HOVER_NEAR_MS)).toBe(true);
    expect(restsAt(hover, false, { x: 400, y: 600 }, 1100)).toBe(false);
    expect(restsAt(null, true, { x: 400, y: 600 }, 1100)).toBe(false);
  });

  it('a stray dot is under 3 mm (19 dp) across and down', () => {
    expect(STRAY_DOT_PX).toBe(19);
    expect(strayDot({ x0: 0, y0: 0, x1: 18, y1: 18 })).toBe(true);
    expect(strayDot({ x0: 0, y0: 0, x1: 19, y1: 2 })).toBe(false);
    expect(strayDot({ x0: 0, y0: 0, x1: 2, y1: 25 })).toBe(false);
  });

  it('a pen used on the tablet turns Draw with a finger off; the tools stay open', () => {
    const on = penMode(PEN_START, { kind: 'finger', on: true });
    expect(penMode(on, { kind: 'penUsed' })).toMatchObject({ open: true, finger: false });
    const off = penMode(PEN_START, { kind: 'penTouched' });
    expect(penMode(off, { kind: 'penUsed' })).toBe(off);
  });

  it('says so when a pen turns the switch off, and says nothing when it was off already (review L1)', () => {
    expect(fingerOffSaid(penMode(PEN_START, { kind: 'finger', on: true }))).toBe(FINGER_OFF_SAID);
    expect(FINGER_OFF_SAID).toBe('Draw with a finger is off: a pen is in use.');
    expect(fingerOffSaid(penMode(PEN_START, { kind: 'penTouched' }))).toBeNull();
  });

  it('the Aa row says why it is off on a tablet that has seen a pen, and how it works everywhere else', () => {
    expect(fingerLine({ tablet: true, penSeen: true, on: false })).toBe(FINGER_OFF_HERE);
    expect(FINGER_OFF_HERE).toBe('Off on this tablet: a pen has been used here. Turn on to draw without one.');
    expect(fingerLine({ tablet: true, penSeen: true, on: true })).toBe(FINGER_HINT);
    expect(fingerLine({ tablet: true, penSeen: false, on: false })).toBe(FINGER_HINT);
    expect(fingerLine({ tablet: false, penSeen: true, on: false })).toBe(FINGER_HINT);
  });
});
