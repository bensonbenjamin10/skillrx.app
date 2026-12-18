import { describe, expect, it } from 'vitest';
import type { Pointer } from './input';
import type { PointerTool } from './toolPort';
import { TOUCH_IDLE, touchStep, type Touch, type TouchEffect, type TouchEvent, type TouchMode, type TouchState } from './touch';

const CLOSED: TouchMode = { open: false, finger: false };
const OPEN: TouchMode = { open: true, finger: false };
const FINGER: TouchMode = { open: true, finger: true };

const at = (id: number, x: number, y = 100): Touch => ({ id, at: { x, y }, abs: { x, y: y + 200 } });
const down = (id: number, x: number, reported: Pointer, near = false, tool?: PointerTool): TouchEvent => ({ kind: 'down', touch: at(id, x), reported, near, tool });
const move = (...touches: Touch[]): TouchEvent => ({ kind: 'move', touches });
const up = (ids: number[], left = 0): TouchEvent => ({ kind: 'up', ids, left });

/** Runs events through the machine; the effects as `kind` (with the touch id for draw and point). */
function run(events: TouchEvent[], mode: TouchMode | ((i: number) => TouchMode), from: TouchState = TOUCH_IDLE): { state: TouchState; did: string[] } {
  let state = from;
  const did: string[] = [];
  const name = (f: TouchEffect) => (f.kind === 'draw' ? `draw:${f.from.id}` : f.kind === 'point' ? `point:${f.at.id}` : f.kind);
  events.forEach((e, i) => {
    const r = touchStep(state, e, typeof mode === 'function' ? mode(i) : mode);
    state = r.state;
    did.push(...r.effects.filter((f) => f.kind !== 'pen').map(name));
  });
  return { state, did };
}

describe('the pen, tools open', () => {
  it('draws from the moment it lands, holds the page, and becomes a change when it lifts', () => {
    expect(run([down(1, 10, 'stylus'), move(at(1, 30)), up([1])], OPEN).did).toEqual(['activate', 'draw:1', 'point:1', 'lift', 'end']);
  });

  it('a tap is a dot', () => expect(run([down(1, 10, 'stylus'), up([1])], OPEN).did).toEqual(['activate', 'draw:1', 'lift', 'end']));

  it('with a finger already down, the pen still writes (H1): reported as the finger, known by its hover', () => {
    const { did, state } = run([down(1, 10, 'touch'), down(2, 300, 'touch', true), move(at(1, 12), at(2, 330)), up([2], 1)], OPEN);
    expect(did).toEqual(['activate', 'draw:2', 'point:2', 'lift', 'end']);
    expect(state).toEqual(TOUCH_IDLE);
  });

  it('a finger first never fails the gesture, so a pen that comes later is heard', () => {
    expect(run([down(1, 10, 'touch'), move(at(1, 60))], OPEN).did).toEqual([]);
  });

  it('when unsure, it scrolls: once the pen’s hover was heard, a pointer reported as the pen beside a finger, not at the hover and with no device answer, never draws (PenTouch)', () => {
    const heard: TouchEvent = { ...down(2, 300, 'stylus'), heard: true } as TouchEvent;
    expect(run([down(1, 10, 'touch'), heard, move(at(2, 360))], OPEN).did).toEqual([]);
  });

  it('where no hover was ever heard and the device cannot say (iPad without Pencil hover), a pen reported as itself after a finger writes, as before R1-173 (review H1)', () => {
    expect(run([down(1, 10, 'touch'), down(2, 300, 'stylus')], OPEN).did).toEqual(['activate', 'draw:2']);
    // The palm rests first, then the pen lands: every stroke writes, not only a second try.
    const pen: TouchEvent = { kind: 'down', touch: at(2, 300), reported: 'stylus', near: false, tool: 'unknown', others: 1, heard: false };
    expect(run([down(1, 10, 'touch'), pen, move(at(2, 330)), up([2], 1)], OPEN).did).toEqual(['activate', 'draw:2', 'point:2', 'lift', 'end']);
  });

  it('while the pen is down a finger does nothing, even reported as a pen (Android repeats the first type)', () => {
    const { did } = run([down(1, 10, 'stylus'), down(2, 300, 'stylus'), move(at(2, 400), at(1, 20)), up([2], 1), move(at(1, 25)), up([1])], OPEN);
    expect(did).toEqual(['activate', 'draw:1', 'point:1', 'point:1', 'lift', 'end']);
  });

  it('the pen first, a finger second: the finger does nothing until the pen lifts; then the page has it', () => {
    const { did, state } = run([down(1, 10, 'stylus'), down(2, 300, 'stylus'), up([1], 1), move(at(2, 400)), up([2])], OPEN);
    expect(did).toEqual(['activate', 'draw:1', 'lift', 'end']);
    expect(state).toEqual(TOUCH_IDLE);
  });

  it('two strokes with a palm resting: each is known by its hover, and the palm never draws', () => {
    const { did } = run([down(5, 500, 'touch'), down(1, 10, 'touch', true), up([1], 1), down(2, 40, 'touch', true), move(at(2, 60)), up([2], 1), move(at(5, 520))], OPEN);
    expect(did).toEqual(['activate', 'draw:1', 'lift', 'end', 'activate', 'draw:2', 'point:2', 'lift', 'end']);
  });

  it('a cancel throws away the stroke', () => {
    expect(run([down(1, 10, 'stylus'), move(at(1, 30)), { kind: 'cancel' }], OPEN)).toEqual({ state: TOUCH_IDLE, did: ['activate', 'draw:1', 'point:1', 'drop'] });
  });

  it('a cancel with nothing drawn does nothing', () => expect(run([down(1, 10, 'touch'), { kind: 'cancel' }], OPEN).did).toEqual([]));

  it('a mouse never writes', () => expect(run([down(1, 10, 'other'), move(at(1, 90)), up([1])], FINGER).did).toEqual(['fail']));
});

describe('the pen, tools closed', () => {
  it('holds the page at once, draws once it has moved 2 px, and the stroke opens the tools', () => {
    expect(run([down(1, 10, 'stylus'), move(at(1, 11)), move(at(1, 12)), move(at(1, 20)), up([1])], CLOSED).did).toEqual(['activate', 'draw:1', 'point:1', 'point:1', 'lift', 'end']);
  });

  it('a tap is let go, so the option or link under it is pressed', () => {
    expect(run([down(1, 10, 'stylus'), move(at(1, 11)), up([1])], CLOSED).did).toEqual(['activate', 'end']);
  });

  it('a resting pen does not draw when the page moves under it (L1: measured in the window)', () => {
    const scrolled: Touch = { id: 1, at: { x: 10, y: 400 }, abs: { x: 10, y: 300 } };
    expect(run([down(1, 10, 'stylus'), move(scrolled), up([1])], CLOSED).did).toEqual(['activate', 'end']);
  });

  it('a finger scrolls and presses: the gesture lets go of it when it lifts', () => {
    expect(run([down(1, 10, 'touch'), move(at(1, 200)), up([1])], CLOSED).did).toEqual(['fail']);
  });

  it('a thumb resting on the edge, then a pen stroke: the pen writes', () => {
    expect(run([down(1, 0, 'touch'), down(2, 300, 'touch', true), move(at(2, 310)), up([2], 1)], CLOSED).did).toEqual(['activate', 'draw:2', 'point:2', 'lift', 'end']);
  });

  it('a second finger without a hover is a finger', () => {
    expect(run([down(1, 0, 'touch'), down(2, 300, 'touch'), move(at(2, 340)), up([2], 1), up([1])], CLOSED).did).toEqual(['fail']);
  });
});

describe('the device says what touched (Android)', () => {
  it('a finger tapping right where the pen just hovered is a finger: no ink, the page has it (the device check)', () => {
    expect(run([down(1, 10, 'stylus', true, 'finger'), move(at(1, 60)), up([1])], OPEN).did).toEqual(['fail']);
    expect(run([down(1, 10, 'touch', true, 'finger'), move(at(1, 60)), up([1])], CLOSED).did).toEqual(['fail']);
  });

  it('a palm never draws: not alone, not near the hover, not with "Draw with a finger" on', () => {
    expect(run([down(1, 10, 'touch', true, 'palm'), move(at(1, 60)), up([1])], OPEN).did).toEqual(['fail']);
    expect(run([down(1, 10, 'touch', false, 'palm'), move(at(1, 60)), up([1])], FINGER).did).toEqual(['fail']);
  });

  it('a pen landing while a palm is down writes, reported as the finger and with no hover', () => {
    const { did, state } = run([down(5, 500, 'touch', false, 'palm'), down(1, 10, 'touch', false, 'stylus'), move(at(1, 30), at(5, 505)), up([1], 1)], OPEN);
    expect(did).toEqual(['activate', 'draw:1', 'point:1', 'lift', 'end']);
    expect(state).toEqual(TOUCH_IDLE);
  });

  it('with the tools closed, the same pen under a palm takes the touch and draws once it moves', () => {
    expect(run([down(5, 500, 'touch', false, 'palm'), down(1, 10, 'touch', false, 'stylus'), move(at(1, 20)), up([1], 1)], CLOSED).did).toEqual(['activate', 'draw:1', 'point:1', 'lift', 'end']);
  });

  it('a finger landing while the pen draws does nothing, even reported as the pen', () => {
    expect(run([down(1, 10, 'stylus', false, 'stylus'), down(2, 300, 'stylus', false, 'finger'), move(at(2, 400), at(1, 20)), up([2], 1), up([1])], OPEN).did).toEqual(['activate', 'draw:1', 'point:1', 'lift', 'end']);
  });

  it('a palm on a finger waiting to draw does not take the page from it', () => {
    expect(run([down(1, 10, 'touch', false, 'finger'), down(5, 500, 'touch', false, 'palm'), move(at(1, 20))], FINGER).did).toEqual(['activate', 'draw:1', 'point:1']);
  });
});

describe('Draw with a finger', () => {
  it('one finger draws once it has moved 4 px', () => {
    expect(run([down(1, 10, 'touch'), move(at(1, 13)), move(at(1, 15)), move(at(1, 40)), up([1])], FINGER).did).toEqual(['activate', 'draw:1', 'point:1', 'point:1', 'lift', 'end']);
  });

  it('a finger tap is the page’s (links and options wait until Done, by the surface)', () => {
    expect(run([down(1, 10, 'touch'), up([1])], FINGER).did).toEqual(['fail']);
  });

  it('two fingers landing together scroll', () => {
    expect(run([down(1, 10, 'touch'), down(2, 80, 'touch'), move(at(1, 40), at(2, 110))], FINGER).did).toEqual(['fail']);
  });

  it('a second finger landing a little late, before the first has drawn, scrolls too', () => {
    expect(run([down(1, 10, 'touch'), move(at(1, 12)), down(2, 80, 'touch')], FINGER).did).toEqual(['fail']);
  });

  it('once one finger draws, a second does nothing until it lifts', () => {
    expect(run([down(1, 10, 'touch'), move(at(1, 20)), down(2, 80, 'touch'), move(at(2, 120), at(1, 30)), up([1], 1)], FINGER).did).toEqual(['activate', 'draw:1', 'point:1', 'point:1', 'lift', 'end']);
  });

  it('a pen landing on a waiting finger takes over and writes (known by the device, or by its hover)', () => {
    expect(run([down(1, 10, 'touch'), down(2, 300, 'stylus', false, 'stylus'), move(at(2, 310)), up([2], 1)], FINGER).did).toEqual(['activate', 'draw:2', 'point:2', 'lift', 'end']);
    expect(run([down(1, 10, 'touch'), down(2, 300, 'touch', true), move(at(2, 310)), up([2], 1)], FINGER).did).toEqual(['activate', 'draw:2', 'point:2', 'lift', 'end']);
  });
});

describe('the tools change under a touch', () => {
  it('the first stroke opens the tools; the same stroke goes on to its end', () => {
    const mode = (i: number) => (i === 0 ? CLOSED : OPEN);
    expect(run([down(1, 10, 'stylus'), move(at(1, 20)), move(at(1, 30)), up([1])], mode).did).toEqual(['activate', 'draw:1', 'point:1', 'point:1', 'lift', 'end']);
  });

  it('the drawing pointer landing again starts a new stroke and drops the old one', () => {
    expect(run([down(1, 10, 'stylus'), down(1, 50, 'stylus')], OPEN).did).toEqual(['activate', 'draw:1', 'drop', 'activate', 'draw:1']);
  });

  it('a re-landing is a new gesture: it is activated again, held, and its stroke ends once (review M1)', () => {
    const { did, state } = run([down(1, 10, 'stylus'), move(at(1, 30)), down(1, 50, 'stylus'), move(at(1, 80)), up([1])], OPEN);
    expect(did).toEqual(['activate', 'draw:1', 'point:1', 'drop', 'activate', 'draw:1', 'point:1', 'lift', 'end']);
    expect(state).toEqual(TOUCH_IDLE);
    const mid = run([down(1, 10, 'stylus'), down(1, 50, 'stylus')], OPEN).state;
    expect(mid.held).toBe(true);
    expect(mid.follow?.drawing).toBe(true);
  });
});

/** Board PenTouch (R1-173, D-86): the four rules, and the stray dot. */
describe('PenTouch: the pen writes, fingers move the page, never both', () => {
  const resting = (id: number, x: number, tool?: PointerTool): TouchEvent => ({ kind: 'down', touch: at(id, x), reported: 'touch', near: false, tool, hovering: true });
  const effects = (events: TouchEvent[], mode: TouchMode) => {
    let state = TOUCH_IDLE;
    const all: TouchEffect['kind'][] = [];
    for (const e of events) {
      const r = touchStep(state, e, mode);
      state = r.state;
      all.push(...r.effects.map((f) => f.kind));
    }
    return { all, state };
  };

  it('a resting hand while the pen hovers is held: no ink, no scroll, no press, until it lifts', () => {
    for (const mode of [CLOSED, OPEN, FINGER]) {
      const { did, state } = run([resting(5, 500), move(at(5, 560)), move(at(5, 640)), up([5])], mode);
      expect(did).toEqual(['activate', 'end']);
      expect(state).toEqual(TOUCH_IDLE);
    }
    // The device's own answer changes nothing: a finger or a palm landing while the pen hovers is held.
    expect(run([resting(5, 500, 'finger'), move(at(5, 600)), up([5])], FINGER).did).toEqual(['activate', 'end']);
    expect(run([resting(5, 500, 'palm'), move(at(5, 600)), up([5])], OPEN).did).toEqual(['activate', 'end']);
  });

  it('then the pen lands beside the resting hand and writes; the hand still does nothing', () => {
    const pen: TouchEvent = { kind: 'down', touch: at(1, 10), reported: 'touch', near: true, hovering: true };
    const { did } = run([resting(5, 500), pen, move(at(1, 40), at(5, 520)), up([1], 1), move(at(5, 600)), up([5])], OPEN);
    expect(did).toEqual(['activate', 'draw:1', 'point:1', 'lift', 'end']);
  });

  it('with the tools closed, a pen tap beside the resting hand is let go once', () => {
    const pen: TouchEvent = { kind: 'down', touch: at(1, 10), reported: 'touch', near: false, tool: 'stylus', hovering: true };
    expect(run([resting(5, 500), pen, up([1], 1)], CLOSED).did).toEqual(['activate', 'end']);
  });

  it('while the pen is down every other touch does nothing (as built), whatever is reported', () => {
    const { did } = run([down(1, 10, 'stylus'), down(2, 300, 'touch'), down(3, 400, 'stylus'), move(at(2, 500), at(3, 600), at(1, 30)), up([2, 3], 1), up([1])], OPEN);
    expect(did).toEqual(['activate', 'draw:1', 'point:1', 'lift', 'end']);
  });

  it('when unsure, it scrolls: with no device answer, only the pointer’s own report or the pen’s hover makes it the pen', () => {
    // Alone and reported as the pen: its own report.
    expect(run([down(1, 10, 'stylus'), up([1])], OPEN).did).toEqual(['activate', 'draw:1', 'lift', 'end']);
    // Two pointers landing together, the one report repeated: neither is sure to be the pen.
    const together = (id: number, x: number, heard = true): TouchEvent => ({ kind: 'down', touch: at(id, x), reported: 'stylus', near: false, tool: 'unknown', others: 1, heard });
    expect(run([together(1, 10), together(2, 300), move(at(1, 60), at(2, 360))], OPEN).did).toEqual([]);
    // Where the pen's hover was never heard, the rule is off and the report decides, as before R1-173 (review H1).
    expect(run([together(1, 10, false), move(at(1, 60))], OPEN).did).toEqual(['activate', 'draw:1', 'point:1']);
    // A finger, a palm, a mouse or an unknown touch reported as a finger never inks.
    for (const tool of ['finger', 'palm', 'mouse', 'unknown'] as const) {
      expect(run([down(1, 10, 'touch', false, tool), move(at(1, 200)), up([1])], OPEN).did).toEqual(['fail']);
    }
  });

  it('a tiny dot or dash from a finger while the pen is away is not saved; a longer stroke is', () => {
    expect(run([down(1, 10, 'touch'), move(at(1, 16)), move(at(1, 22)), up([1])], FINGER).did).toEqual(['activate', 'draw:1', 'point:1', 'point:1', 'drop', 'end']);
    expect(run([down(1, 10, 'touch'), move(at(1, 16)), move(at(1, 40)), up([1])], FINGER).did).toEqual(['activate', 'draw:1', 'point:1', 'point:1', 'lift', 'end']);
  });

  it('the pen’s own dot is kept, and a finger’s small eraser or lasso stroke is not thrown away', () => {
    expect(run([down(1, 10, 'stylus'), up([1])], OPEN).did).toEqual(['activate', 'draw:1', 'lift', 'end']);
    expect(run([down(1, 10, 'touch'), move(at(1, 16)), up([1])], { ...FINGER, tool: 'eraser' }).did).toEqual(['activate', 'draw:1', 'point:1', 'lift', 'end']);
    expect(run([down(1, 10, 'touch'), move(at(1, 16)), up([1])], { ...FINGER, tool: 'lasso' }).did).toEqual(['activate', 'draw:1', 'point:1', 'lift', 'end']);
  });

  it('says when the pen is followed, so a tablet turns "Draw with a finger" off; a finger never says it', () => {
    expect(effects([down(1, 10, 'stylus')], FINGER).all).toEqual(['activate', 'pen', 'draw']);
    expect(effects([down(1, 10, 'stylus')], CLOSED).all).toEqual(['activate', 'pen']);
    expect(effects([down(1, 10, 'touch'), move(at(1, 60))], FINGER).all).not.toContain('pen');
    expect(effects([resting(5, 500)], FINGER).all).not.toContain('pen');
  });
});
