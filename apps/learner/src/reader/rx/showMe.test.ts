import type { Block, RxMark, RxPart } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { at, back, held, litOf, mediaAction, mediaStep, next, onMedia, pause, resume, setMoving, shown, stepAction, stepsItself, stripOf, wordsAt, type MediaStep } from './showMe';

const mark = (n: number, label: string): RxMark => ({ n, block: `b${n}`, part: null, cell: null, range: [0, 5], label });
const MARKS = [mark(2, 'The clue that points to cancer'), mark(1, 'The rash comes with each spike'), mark(3, 'Exclude infection and lymphoma first')];
const show = (moving = false) => shown('turn-1', MARKS, moving);

describe('Show me: the walk through Rx’s marks', () => {
  it('first only shows the marks, in the order of their numbers, all lit', () => {
    const s = show();
    expect(s.marks.map((m) => m.n)).toEqual([1, 2, 3]);
    expect(litOf(s)).toBeNull();
    expect(stripOf(s)).toMatchObject({ line: 'Rx is showing you', text: '3 places from this answer', walking: false, canMove: true });
    // One place is named, not counted.
    expect(stripOf(shown('t', [mark(1, 'One')], false))).toMatchObject({ text: 'One', canMove: false });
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

const FILM = { id: 'b-film', type: 'labelled-image', labels: [{ id: 'l-lobe', text: 'Consolidation, right upper lobe' }, { id: 'l-fissure', text: 'Horizontal fissure: the sharp lower border' }] } as unknown as Block;
const LABEL: RxPart = { type: 'label', block: 'b-film', label: 'l-fissure', text: 'Horizontal fissure: the sharp lower border' };
const CLIP: RxPart = { type: 'clip', block: 'b-echo', title: 'Finding a vegetation on echo', chapter: { id: 'c2', number: 2, title: 'Finding a vegetation' }, from: 42, to: 90, durationSec: 372 };
const label = mediaStep([LABEL], [FILM]) as Extract<MediaStep, { kind: 'label' }>;
const clip = mediaStep([{ type: 'point', text: 'Watch the leaflet.', mark: 1 }, CLIP], []) as Extract<MediaStep, { kind: 'clip' }>;

describe('Show me: the picture label or video part an answer points at', () => {
  it('names a label by its number on the picture, and a video part by its chapter and times', () => {
    expect(label).toEqual({ kind: 'label', block: 'b-film', label: 'l-fissure', n: 2, text: 'Label 2, Horizontal fissure' });
    expect(clip).toEqual({ kind: 'clip', block: 'b-echo', chapter: 'c2', from: 42, to: 90, text: 'Finding a vegetation, 0:42 to 1:30' });
    // Without a chapter the video's own title; a label whose picture is not shown keeps its words.
    expect(mediaStep([{ ...CLIP, chapter: null }], [])).toMatchObject({ chapter: null, text: 'Finding a vegetation on echo, 0:42 to 1:30' });
    // A chapter the note's video does not have: the part is still its seconds, in that video.
    const video = { type: 'video', id: 'b-echo', chapters: [{ id: 'c9', from: 0, to: 42, title: 'Other' }] } as unknown as Block;
    expect(mediaStep([CLIP], [video])).toMatchObject({ block: 'b-echo', chapter: null, from: 42, to: 90 });
    expect(mediaStep([LABEL], [])).toMatchObject({ text: 'Horizontal fissure: the sharp lower border' });
    expect(mediaStep([{ type: 'text', text: 'Only words.' }], [FILM])).toBeNull();
  });

  it('is the whole show when the answer marked no lines: one step, named, with no switch', () => {
    const s = shown('t', [], false, label);
    expect(stripOf(s)).toMatchObject({ line: 'Rx is showing you', text: 'Label 2, Horizontal fissure', walking: false, canMove: false, marks: true });
    const w = at(s);
    expect(stripOf(w)).toMatchObject({ line: 'Rx is showing you · 1 of 1', text: 'Label 2, Horizontal fissure', left: 'back', right: 'done' });
    expect(onMedia(w)).toBe(true);
    expect(next(w)).toBe(w);
  });

  it('comes after the marks, as the walk’s last step, and no mark is lit on it', () => {
    const s = next(next(next(at(shown('t', MARKS, false, clip)))));
    expect(stripOf(s)).toMatchObject({ line: 'Rx is showing you · 4 of 4', text: 'Finding a vegetation, 0:42 to 1:30', right: 'done' });
    expect(litOf(s)).toBe(0);
    expect(wordsAt(s)).toBe('Finding a vegetation, 0:42 to 1:30');
    expect(onMedia(back(s))).toBe(false);
    expect(litOf(back(s))).toBe(3);
    expect(stripOf(shown('t', MARKS, false, clip))).toMatchObject({ text: '4 places from this answer', canMove: true, marks: true });
  });

  it('a mark is brought into view; so is a label, which is lit by its own action', () => {
    expect(stepAction(at(shown('t', MARKS, false, label)))).toEqual({ name: 'reader.open', input: { anchor: { block: 'b1', range: [0, 5] } } });
    expect(stepAction(at(shown('t', [], false, label)))).toEqual({ name: 'reader.open', input: { anchor: { block: 'b-film', part: 'l-fissure' } } });
    expect(mediaAction(label)).toEqual({ name: 'image.showLabel', input: { anchor: { block: 'b-film', part: 'l-fissure' } } });
    expect(stepAction(shown('t', [], false, label))).toBeNull();
  });

  it('a video part plays when the doctor took the step; when Rx took it by itself it is only brought into view', () => {
    const tapped = at(shown('t', [], false, clip));
    expect(stepAction(tapped)).toEqual({ name: 'media.playRange', input: { anchor: { block: 'b-echo', part: 'c2' }, from: 42, to: 90 } });
    const byItself = next(at(shown('t', [mark(1, 'One')], true, clip)), true);
    expect(onMedia(byItself)).toBe(true);
    expect(stepAction(byItself)).toEqual({ name: 'reader.open', input: { anchor: { block: 'b-echo' } } });
    // The doctor started the part from the answer and it plays now: the step brings it into view, and does not start it again.
    expect(stepAction(tapped, true)).toEqual({ name: 'reader.open', input: { anchor: { block: 'b-echo' } } });
    // That is about a video only: a mark or a label is opened as ever.
    expect(stepAction(at(shown('t', [mark(1, 'One')], false, clip)), true)).toEqual(stepAction(at(shown('t', [mark(1, 'One')], false, clip))));
    // Rx has nowhere further to go by itself.
    expect(stepsItself(byItself)).toBe(false);
  });
});
