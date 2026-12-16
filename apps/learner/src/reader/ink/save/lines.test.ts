import { describe, expect, it } from 'vitest';
import { decodeInk } from '../engine';
import { penFrame } from '../pen/frame';
import { addChange, eraseChange, made, NO_STEPS, shownLines } from '../pen/steps';
import { buildStrokes } from '../pen/stroke';
import { BLOCKS, stroke, TABLET, TABLET_HERE } from '../testInk';
import { joinWaiting, leftQueue, NO_WAITING, saveLine, waitingInk, withWaiting } from './lines';
import { EMPTY_QUEUE, enqueue } from './queue';

let n = 0;
const id = () => `88888888-8888-4888-8888-${String(++n).padStart(12, '0')}`;
const frame = penFrame(TABLET_HERE, 'tablet')!;
const rect = { block: 'b-b', x: 0, y: 0, width: 680, height: 100, own: false, space: 'px' as const };
const lift = (y: number) => addChange(id(), 'fuo', 1, frame, buildStrokes({ tool: 'pen', colour: 'red', points: [{ x: 10, y }, { x: 200, y }] }, rect, frame.width, id), BLOCKS);
const saved = decodeInk([stroke({ block: 'b-a' })], [TABLET]).lines;

describe('what the pen says about saving', () => {
  it('full first, then a stop, then offline with ink waiting; nothing when it works', () => {
    expect(saveLine('sending', 3, true)).toEqual({ kind: 'full' });
    expect(saveLine('failed', 1, false)).toEqual({ kind: 'failed' });
    expect(saveLine('offline', 2, false)).toEqual({ kind: 'offline' });
    expect(saveLine('offline', 0, false)).toBeNull();
    expect(saveLine('sending', 2, false)).toBeNull();
  });
});

describe('ink waiting on the device', () => {
  it('a note opened again shows its waiting strokes where they were written, and its waiting erases', () => {
    const a = lift(30);
    const e = eraseChange(id(), 'fuo', 1, [saved[0]!.id]);
    let q = enqueue(EMPTY_QUEUE, { id: a.id, topic: 'fuo', step: 1, applied: true }, a.body);
    q = enqueue(q, { id: e.id, topic: 'fuo', step: 1, applied: true }, e.body);
    const w = waitingInk(q, 'fuo', 1, BLOCKS);
    // The same line the pen drew (same place, frame and points as decoded), so taking it from the store draws nothing new.
    expect(w.lines).toEqual(decodeInk([{ ...stroke(), id: a.lines[0]!.id, block: 'b-b', section: 'h-1', after: 'b-a', points: a.body.add![0]!.points, size: a.body.add![0]!.size, frame: a.id, at: '' }], [{ ...frame, id: a.id }]).lines);
    expect(withWaiting(saved, w)!.map((l) => l.id)).toEqual([a.lines[0]!.id]);
    expect(w.lines[0]!.points).toEqual(a.lines[0]!.points);
    expect(w.lines[0]!.width).toEqual(a.lines[0]!.width);
    expect(waitingInk(q, 'fuo', 1, BLOCKS, new Set([a.id, e.id]))).toBe(NO_WAITING);
    expect(waitingInk(q, 'other', 1, BLOCKS)).toBe(NO_WAITING);
  });

  it('a waiting stroke that is also in the store or saved is drawn once (no double draw when it is taken)', () => {
    const a = lift(30);
    const q = enqueue(EMPTY_QUEUE, { id: a.id, topic: 'fuo', step: 1, applied: true }, a.body);
    const w = waitingInk(q, 'fuo', 1, BLOCKS);
    const both = shownLines(withWaiting(saved, w), made(NO_STEPS, a))!;
    expect(both.map((l) => l.id)).toEqual([saved[0]!.id, a.lines[0]!.id]);
    const afterReload = withWaiting([...saved, ...w.lines], w)!;
    expect(afterReload).toHaveLength(2);
  });

  it('held until the list is read again: taken changes left the queue, so the list is asked for', () => {
    const a = lift(30);
    const w = waitingInk(enqueue(EMPTY_QUEUE, { id: a.id, topic: 'fuo', step: 1, applied: true }, a.body), 'fuo', 1, BLOCKS);
    const held = joinWaiting(NO_WAITING, w);
    expect(leftQueue(held, w)).toBe(false);
    expect(leftQueue(held, NO_WAITING)).toBe(true);
    expect(withWaiting(saved, joinWaiting(held, NO_WAITING))).toHaveLength(2);
  });

  it('a highlight the lasso deleted offline stays hidden when the note is opened again (review M6)', () => {
    const mark = id();
    const del = { id: id(), step: 1, applied: true, lines: [], body: { topic: 'fuo', version: 1, step: 1, erase: [saved[0]!.id], hide: [mark] } };
    let q = enqueue(EMPTY_QUEUE, { id: del.id, topic: 'fuo', step: 1, applied: true }, del.body);
    const w = waitingInk(q, 'fuo', 1, BLOCKS);
    expect([...w.hidden]).toEqual([mark]);
    expect(withWaiting(saved, w)).toEqual([]);
    // Held until a list asked after it was taken: it does not flash back in between.
    expect(leftQueue(joinWaiting(NO_WAITING, w), NO_WAITING)).toBe(true);
    expect([...joinWaiting(w, NO_WAITING).hidden]).toEqual([mark]);
    // Its Undo, made offline too, takes the Delete's place in the queue: nothing is hidden any more.
    q = enqueue(q, { id: del.id, topic: 'fuo', step: 2, applied: false }, undefined);
    expect(waitingInk(q, 'fuo', 1, BLOCKS)).toBe(NO_WAITING);
    // The open note's own Delete is held by its lasso, never from here.
    expect(waitingInk(enqueue(EMPTY_QUEUE, { id: del.id, topic: 'fuo', step: 1, applied: true }, del.body), 'fuo', 1, BLOCKS, new Set([del.id]))).toBe(NO_WAITING);
  });
});
