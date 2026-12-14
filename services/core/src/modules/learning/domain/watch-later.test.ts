import { describe, expect, it } from 'vitest';
import { addedRow, decideAdd, decideUndo, listed, type MediaFacts, stillThere, type StoredWatch, watchView } from './watch-later';

const T0 = new Date('2026-12-14T08:00:00Z');
const T1 = new Date('2026-12-14T08:05:00Z');
const T2 = new Date('2026-12-14T08:10:00Z');
const video: MediaFacts = { blockId: 'b-video', kind: 'video', ref: 'mr-murmur', title: 'MR murmur', durationSec: 68 };
const lesson: MediaFacts = { blockId: 'b-lesson', kind: 'lesson', ref: 'b-lesson', title: 'Sort the shapes', durationSec: 240 };
const ask = { doctorId: 'd1', topicSlug: 'fuo', blockId: 'b-video', addId: 'a1', source: 'listen' as const };
const row = (over: Partial<StoredWatch> = {}): StoredWatch => ({ ...addedRow(ask, video, 3, null, T0), ...over });

describe('decideAdd', () => {
  it('a new add puts the item in her list; the same add again is a replay', () => {
    expect(decideAdd(null, null, ask)).toBe('put');
    expect(decideAdd(row(), row(), ask)).toBe('replay');
  });
  it('an item waiting from an earlier add is left as it is', () => {
    expect(decideAdd(null, row({ addId: 'a0' }), { ...ask, addId: 'a2' })).toBe('already');
  });
  it('a watched, removed or undone item is put back by a new add', () => {
    for (const state of ['watched', 'removed', 'undone'] as const) expect(decideAdd(null, row({ addId: 'a0', state }), { ...ask, addId: 'a2' })).toBe('put');
  });
  it("an id that is another doctor's, another note's or another block's is a conflict", () => {
    expect(decideAdd(row({ doctorId: 'd2' }), null, ask)).toBe('conflict');
    expect(decideAdd(row({ topicSlug: 'aki' }), null, ask)).toBe('conflict');
    expect(decideAdd(row({ blockId: 'b-lesson' }), null, ask)).toBe('conflict');
  });
});

describe('addedRow', () => {
  it('takes the live facts and remembers what it replaced', () => {
    const fresh = addedRow(ask, video, 3, null, T1);
    expect(fresh).toMatchObject({ kind: 'video', mediaRef: 'mr-murmur', title: 'MR murmur', durationSec: 68, topicVersion: 3, state: 'waiting', priorState: null, priorAt: null, addedAt: T1, stateAt: T1 });
    const back = addedRow({ ...ask, addId: 'a2' }, video, 4, row({ state: 'watched', stateAt: T1 }), T2);
    expect(back).toMatchObject({ addId: 'a2', state: 'waiting', priorState: 'watched', priorAt: T1, topicVersion: 4 });
  });
});

describe('decideUndo', () => {
  it('an Undo of the add that made the item takes it out of her list', () => {
    expect(decideUndo(row(), 'a1', T1)).toEqual({ kind: 'back', state: 'undone', at: T1 });
  });
  it('an Undo of an add that put a watched item back makes it watched again, at its old time', () => {
    const back = addedRow({ ...ask, addId: 'a2' }, video, 3, row({ state: 'watched', stateAt: T0 }), T1);
    expect(decideUndo(back, 'a2', T2)).toEqual({ kind: 'back', state: 'watched', at: T0 });
  });
  it('changes nothing for another add, or once she marked, removed or undid it', () => {
    expect(decideUndo(row(), 'a9', T1)).toEqual({ kind: 'none' });
    for (const state of ['watched', 'removed', 'undone'] as const) expect(decideUndo(row({ state }), 'a1', T1)).toEqual({ kind: 'none' });
  });
  it('an Undo before its add is kept', () => {
    expect(decideUndo(null, 'a1', T1)).toEqual({ kind: 'before' });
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
