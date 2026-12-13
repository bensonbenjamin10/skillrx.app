import type { RxMark } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { at, back, held, litOf, next, pause, resume, setMoving, shown, stepsItself, stripOf } from './showMe';

const mark = (n: number, label: string): RxMark => ({ n, block: `b${n}`, part: null, cell: null, range: [0, 5], label });
const MARKS = [mark(2, 'The clue that points to cancer'), mark(1, 'The rash comes with each spike'), mark(3, 'Exclude infection and lymphoma first')];
const show = (moving = false) => shown('turn-1', MARKS, moving);

describe('Show me: the walk through Rx’s marks', () => {
  it('first only shows the marks, in the order of their numbers, all lit', () => {
    const s = show();
    expect(s.marks.map((m) => m.n)).toEqual([1, 2, 3]);
    expect(litOf(s)).toBeNull();
    expect(stripOf(s)).toMatchObject({ line: 'Rx is showing you', text: '3 places from this answer', walking: false, canMove: true });
    expect(stripOf(shown('t', [mark(1, 'One')], false))).toMatchObject({ text: '1 place from this answer', canMove: false });
  });

  it('starts at the first step, or at the number tapped', () => {
    expect(litOf(at(show()))).toBe(1);
    expect(litOf(at(show(), 3))).toBe(3);
    expect(litOf(at(show(), 9))).toBe(1);
    expect(stripOf(at(show()))).toMatchObject({ line: 'Rx is showing you · 1 of 3', text: 'The rash comes with each spike', walking: true, left: 'back', right: 'next' });
  });

  it('the doctor steps on; the last step offers Done and stays the last', () => {
    const s = next(next(at(show())));
    expect(stripOf(s)).toMatchObject({ line: 'Rx is showing you · 3 of 3', text: 'Exclude infection and lymphoma first', left: 'back', right: 'done' });
    expect(next(s)).toBe(s);
    expect(s.moved).toBe(0);
  });

  it('back goes a step back, and from the first step out of the walk', () => {
    expect(litOf(back(next(at(show()))))).toBe(1);
    const out = back(at(show()));
    expect(out.step).toBeNull();
    expect(stripOf(out).walking).toBe(false);
  });

  it('Rx steps by itself only while the switch is on and nothing paused it', () => {
    expect(stepsItself(at(show()))).toBe(false);
    const moving = at(show(true));
    expect(stepsItself(moving)).toBe(true);
    expect(stripOf(moving)).toMatchObject({ left: 'pause', right: 'next' });
    const paused = pause(moving);
    expect(stepsItself(paused)).toBe(false);
    expect(stripOf(paused)).toMatchObject({ line: 'Paused · 1 of 3', left: 'resume' });
    expect(stepsItself(resume(paused))).toBe(true);
    expect(stepsItself(setMoving(paused, false))).toBe(false);
    expect(stripOf(setMoving(paused, false))).toMatchObject({ line: 'Rx is showing you · 1 of 3', left: 'back' });
  });

  it('Back while Rx moves the screen is the doctor taking over: Rx waits there, and does not step forward again', () => {
    const end = next(next(at(show(true)), true), true);
    const went = back(end);
    expect(litOf(went)).toBe(2);
    expect(stepsItself(went)).toBe(false);
    expect(stripOf(went)).toMatchObject({ line: 'Paused · 2 of 3', left: 'resume', right: 'next' });
    expect(stepsItself(resume(went))).toBe(true);
    // Without the switch, Back is only a step back.
    expect(back(next(at(show()))).paused).toBe(false);
  });

  it('says whether Rx took the step itself, and counts its own steps from the start of each walk', () => {
    const one = next(at(show(true)), true);
    expect(one).toMatchObject({ auto: true, moved: 1 });
    expect(next(resume(back(one)))).toMatchObject({ auto: false, moved: 1 });
    // Out of the walk and in again: the doctor's own tap, and a new count.
    const again = at(back(back(one)));
    expect(again).toMatchObject({ step: 0, auto: false, moved: 0 });
    // A number tapped during the walk keeps the walk's count.
    expect(at(one, 3)).toMatchObject({ auto: false, moved: 1 });
  });

  it('a step of Rx’s own that could not be shown stops it stepping by itself', () => {
    const s = held(next(at(show(true)), true));
    expect(stepsItself(s)).toBe(false);
    expect(stripOf(s)).toMatchObject({ line: 'Paused · 2 of 3', left: 'resume' });
    const mine = at(show());
    expect(held(mine)).toBe(mine);
  });

  it('a tap on the note pauses nothing unless Rx is moving the screen', () => {
    const s = at(show());
    expect(pause(s)).toBe(s);
    expect(pause(show(true))).toMatchObject({ paused: false });
  });

  it('at the last step Rx has nowhere to go: no Pause, and Done', () => {
    const s = next(next(at(show(true)), true), true);
    expect(s.moved).toBe(2);
    expect(stepsItself(s)).toBe(false);
    expect(stripOf(s)).toMatchObject({ line: 'Rx is showing you · 3 of 3', left: 'back', right: 'done' });
    expect(pause(s)).toBe(s);
  });

  it('Rx takes at most 20 steps by itself in a walk', () => {
    const many = Array.from({ length: 30 }, (_, i) => mark(i + 1, `Step ${i + 1}`));
    let s = at(shown('t', many, true));
    let steps = 0;
    while (stepsItself(s)) {
      s = next(s, true);
      steps++;
    }
    expect(steps).toBe(20);
    expect(litOf(next(s))).toBe(22);
  });
});
