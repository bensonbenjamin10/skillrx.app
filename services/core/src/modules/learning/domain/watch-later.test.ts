import { describe, expect, it } from 'vitest';
import { addedRow, decideAdd, decideUndo, listed, type MediaFacts, type SpentAdd, stillThere, type StoredWatch, watchView } from './watch-later';

const T0 = new Date('2026-12-14T08:00:00Z');
const T1 = new Date('2026-12-14T08:05:00Z');
const T2 = new Date('2026-12-14T08:10:00Z');
const video: MediaFacts = { blockId: 'b-video', kind: 'video', ref: 'mr-murmur', title: 'MR murmur', durationSec: 68 };
const lesson: MediaFacts = { blockId: 'b-lesson', kind: 'lesson', ref: 'b-lesson', title: 'Sort the shapes', durationSec: 240 };
const ask = { doctorId: 'd1', topicSlug: 'fuo', blockId: 'b-video', addId: 'a1', source: 'listen' as const };
const row = (over: Partial<StoredWatch> = {}): StoredWatch => ({ ...addedRow(ask, video, 3, null, T0), ...over });

const spentOf = (over: Partial<SpentAdd> = {}): SpentAdd => ({ addId: 'a1', doctorId: 'd1', topicSlug: 'fuo', blockId: 'b-video', at: T0, undoneAt: null, ...over });

describe('decideAdd', () => {
  it('a new add puts the item in her list; the same add again is a replay', () => {
    expect(decideAdd(null, null, null, ask, video)).toBe('put');
    expect(decideAdd(row(), null, row(), ask, video)).toBe('replay');
  });
  it('an item waiting from an earlier add is left as it is', () => {
    expect(decideAdd(null, null, row({ addId: 'a0' }), { ...ask, addId: 'a2' }, video)).toBe('already');
  });
  it('a watched, removed or undone item is put back by a new add', () => {
    for (const state of ['watched', 'removed', 'undone'] as const) expect(decideAdd(null, null, row({ addId: 'a0', state }), { ...ask, addId: 'a2' }, video)).toBe('put');
  });
  it('a waiting item whose block a republish gave another video or kind is replaced by the new add (M2)', () => {
    const other = { ...video, ref: 'another' };
    expect(decideAdd(null, null, row({ addId: 'a0' }), { ...ask, addId: 'a2' }, other)).toBe('put');
    expect(decideAdd(null, null, row({ addId: 'a0' }), { ...ask, addId: 'a2' }, { ...video, kind: 'lesson', ref: 'b-video' })).toBe('put');
  });
  it('a spent add (undone, early Undo, changed nothing, replaced) never writes, whatever the row holds (M1)', () => {
    for (const state of ['waiting', 'watched', 'removed', 'undone'] as const) {
      expect(decideAdd(null, spentOf({ undoneAt: T1 }), row({ addId: 'a0', state }), ask, video)).toBe('spent');
    }
    expect(decideAdd(null, spentOf(), null, ask, video)).toBe('spent');
  });
  it("an id that is another doctor's, another note's or another block's is a conflict", () => {
    expect(decideAdd(row({ doctorId: 'd2' }), null, null, ask, video)).toBe('conflict');
    expect(decideAdd(row({ topicSlug: 'aki' }), null, null, ask, video)).toBe('conflict');
    expect(decideAdd(row({ blockId: 'b-lesson' }), null, null, ask, video)).toBe('conflict');
    expect(decideAdd(null, spentOf({ doctorId: 'd2' }), null, ask, video)).toBe('conflict');
  });
});

describe('addedRow', () => {
  it('takes the live facts and remembers what it replaced', () => {
    const fresh = addedRow(ask, video, 3, null, T1);
    expect(fresh).toMatchObject({ kind: 'video', mediaRef: 'mr-murmur', title: 'MR murmur', durationSec: 68, topicVersion: 3, state: 'waiting', priorState: null, priorAt: null, addedAt: T1, stateAt: T1 });
    const back = addedRow({ ...ask, addId: 'a2' }, video, 4, row({ state: 'watched', stateAt: T1 }), T2);
    expect(back).toMatchObject({ addId: 'a2', state: 'waiting', priorState: 'watched', priorAt: T1, topicVersion: 4 });
  });
  it('never carries "watched" across to another video: its Undo leaves it removed (M2)', () => {
    const other = { ...video, ref: 'another', title: 'Another' };
    const over = addedRow({ ...ask, addId: 'a2' }, other, 4, row({ state: 'watched', stateAt: T1 }), T2);
    expect(over).toMatchObject({ mediaRef: 'another', title: 'Another', priorState: 'removed', priorAt: T1 });
    expect(addedRow({ ...ask, addId: 'a2' }, other, 4, row(), T2)).toMatchObject({ priorState: null, priorAt: null });
  });
});

describe('decideUndo', () => {
  const at = { doctorId: 'd1', topicSlug: 'fuo', blockId: 'b-video', addId: 'a1' };
  it('an Undo of the add that made the item takes it out of her list', () => {
    expect(decideUndo(row(), null, at, T1)).toEqual({ kind: 'back', state: 'undone', at: T1 });
  });
  it('an Undo of an add that put a watched item back makes it watched again, at its old time', () => {
    const back = addedRow({ ...ask, addId: 'a2' }, video, 3, row({ state: 'watched', stateAt: T0 }), T1);
    expect(decideUndo(back, null, { ...at, addId: 'a2' }, T2)).toEqual({ kind: 'back', state: 'watched', at: T0 });
  });
  it('changes nothing once she marked, removed or undid it, for a spent add, or for another doctor’s or block’s add', () => {
    for (const state of ['watched', 'removed', 'undone'] as const) expect(decideUndo(row({ state }), null, at, T1)).toEqual({ kind: 'none' });
    expect(decideUndo(null, spentOf(), at, T1)).toEqual({ kind: 'none' });
    expect(decideUndo(row({ doctorId: 'd2' }), null, at, T1)).toEqual({ kind: 'none' });
    expect(decideUndo(row({ blockId: 'b-lesson' }), null, at, T1)).toEqual({ kind: 'none' });
  });
  it('an Undo of an add not known yet is kept, whatever the block holds (M1)', () => {
    expect(decideUndo(null, null, at, T1)).toEqual({ kind: 'before' });
  });
});

describe('the item on the wire', () => {
  const live = new Map([[video.blockId, { ...video, title: 'MR murmur, renamed', durationSec: 70 }]]);
  it('reads the live title and length while the note has the same video at the block', () => {
    expect(watchView(row(), live)).toEqual({ blockId: 'b-video', kind: 'video', title: 'MR murmur, renamed', durationSec: 70, source: 'listen', state: 'waiting', gone: false, version: 3, addedAt: T0.toISOString(), watchedAt: null });
  });
  it('is gone, with its kept words, when the block left the note, holds another video, or the note is not live', () => {
    expect(watchView(row(), new Map())).toMatchObject({ gone: true, title: 'MR murmur', durationSec: 68 });
    expect(watchView(row(), new Map([[video.blockId, { ...video, ref: 'another' }]]))).toMatchObject({ gone: true });
    expect(watchView(row(), new Map([[video.blockId, { ...video, kind: 'lesson' as const }]]))).toMatchObject({ gone: true });
    expect(watchView(row(), null)).toMatchObject({ gone: true });
    expect(stillThere(row(), live)).not.toBeNull();
  });
  it('says when she watched it', () => {
    expect(watchView(row({ state: 'watched', stateAt: T2 }), live).watchedAt).toBe(T2.toISOString());
  });
});

describe('listed', () => {
  it("holds what waits and what she watched, in the note's order, gone items last and oldest first", () => {
    const rows = [
      row({ blockId: 'b-old', mediaRef: 'x', addedAt: T2 }),
      row({ blockId: 'b-video', addedAt: T1 }),
      addedRow({ ...ask, blockId: 'b-lesson', addId: 'a3' }, lesson, 3, null, T2),
      row({ blockId: 'b-older', mediaRef: 'y', addedAt: T0, state: 'watched' }),
      row({ blockId: 'b-removed', state: 'removed' }),
      row({ blockId: 'b-undone', state: 'undone' }),
    ];
    // In the note, the lesson comes before the video.
    expect(listed(rows, [lesson, video]).map((i) => [i.blockId, i.state, i.gone])).toEqual([
      ['b-lesson', 'waiting', false],
      ['b-video', 'waiting', false],
      ['b-older', 'watched', true],
      ['b-old', 'waiting', true],
    ]);
  });
});
