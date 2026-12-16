import { describe, expect, it } from 'vitest';
import { decodeInk } from '../engine';
import { BLOCKS, TABLET, stroke } from '../testInk';
import { penFrame } from './frame';
import { addChange, eraseChange, made, NO_STEPS, placeOf, redo, shownLines, undo, wire } from './steps';
import { buildStrokes } from './stroke';
import { TABLET_HERE } from '../testInk';

let n = 0;
const id = () => `44444444-4444-4444-8444-${String(++n).padStart(12, '0')}`;
const frame = penFrame(TABLET_HERE, 'tablet')!;
const rect = { block: 'b-b', x: 0, y: 0, width: 680, height: 100, own: false, space: 'px' as const };
const drawn = (y: number) => buildStrokes({ tool: 'pen', colour: 'red', points: [{ x: 10, y }, { x: 200, y }] }, rect, frame.width, id);
const saved = decodeInk([stroke({ block: 'b-a' })], [TABLET]).lines;

describe('her changes on the note', () => {
  it('a stroke is a change that adds it, placed by its section and the block before it', () => {
    const c = addChange(id(), 'fuo', 2, frame, drawn(30), BLOCKS);
    expect(c.body).toMatchObject({ topic: 'fuo', version: 2, step: 1, frame });
    expect(c.lines[0]).toMatchObject({ block: 'b-b', section: 'h-1', after: 'b-a', fits: true, frame: { ...frame, id: c.id } });
    expect(placeOf(BLOCKS, 'h-1')).toEqual({ section: 'h-1', after: null });
  });

  it('Undo and Redo step the same change; a new change ends Redo', () => {
    const a = addChange(id(), 'fuo', 2, frame, drawn(30), BLOCKS);
    const b = addChange(id(), 'fuo', 2, frame, drawn(60), BLOCKS);
    let s = made(made(NO_STEPS, a), b);
    s = undo(s);
    expect(wire(s.changes[1]!)).toEqual({ topic: 'fuo', step: 2, applied: false });
    s = redo(s);
    expect(wire(s.changes[1]!)).toEqual({ ...b.body, step: 3 });
    s = undo(s);
    const c = addChange(id(), 'fuo', 2, frame, drawn(90), BLOCKS);
    s = made(s, c);
    expect(s.undone).toEqual([]);
    expect(redo(s)).toBe(s);
    // The undone change stays on the list: its Undo has to reach the server too (part 3).
    expect(s.changes.map((x) => x.applied)).toEqual([true, false, true]);
  });

  it('shows her saved ink with this session’s, less what is erased or undone', () => {
    const a = addChange(id(), 'fuo', 2, frame, drawn(30), BLOCKS);
    const e = eraseChange(id(), 'fuo', 2, [saved[0]!.id]);
    let s = made(made(NO_STEPS, a), e);
    expect(shownLines(saved, s)?.map((l) => l.id)).toEqual([a.lines[0]!.id]);
    s = undo(s);
    expect(shownLines(saved, s)?.map((l) => l.id)).toEqual([saved[0]!.id, a.lines[0]!.id]);
    // Saved by part 3 and listed again: drawn once.
    expect(shownLines([...saved, a.lines[0]!], s)).toHaveLength(2);
    s = undo(s);
    expect(shownLines([...saved, a.lines[0]!], s)?.map((l) => l.id)).toEqual([saved[0]!.id]);
    expect(shownLines(saved, NO_STEPS, new Set([saved[0]!.id]))).toEqual([]);
    expect(shownLines(null, NO_STEPS)).toBeNull();
  });
});
