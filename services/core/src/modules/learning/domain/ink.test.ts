import { encodeInkPoints, type InkChangeBody } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { type BlocksAt, changeBodyKey, hiddenHighlights, inkChangeCost, inkFits, INK_PENDING_MAX, type InkState, judgeChange, shownInk, type StoredChange, type StoredItem, type StrokeHead } from './ink';

const T0 = new Date('2026-12-14T10:00:00Z');
const at = (min: number) => new Date(T0.getTime() + min * 60_000);
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const frame = { width: 600, textScale: 1, platform: 'ios', layout: 1, device: 'tablet' } as const;
const pts = (n = 3) => encodeInkPoints(Array.from({ length: n }, (_, i) => ({ x: i * 10, y: i })));

const stroke = (n: number, change: number, extra: Partial<StrokeHead> = {}): StrokeHead => ({
  id: id(n), topicSlug: 'fuo', block: 'b-t', section: 'h', after: 'h', topicVersion: 3, blockPrint: 'b1:old', tool: 'pen', colour: 'ink', size: 20, space: 'px', side: null, cleared: false, pointCount: 3, changeId: id(change), createdAt: T0, ...extra,
});
const change = (n: number, applied: boolean, min = 0): [string, StoredChange] => [id(n), { id: id(n), topicSlug: 'fuo', topicVersion: 3, bodyHash: 'h', frame, outcome: [], applied, step: 1, createdAt: at(min) }];
const item = (change: number, target: number, kind: StoredItem['kind'], version: number | null = null, print: string | null = null): StoredItem => ({ changeId: id(change), targetId: id(target), kind, version, print });

describe('what shows (order-free)', () => {
  it('a stroke shows when its change is applied and no applied change erases it; two erases need two undos', () => {
    const strokes = [stroke(1, 100), stroke(2, 100), stroke(3, 101)];
    const changes = new Map([change(100, true), change(101, false), change(102, true), change(103, true)]);
    const items = [item(102, 1, 'erase'), item(103, 1, 'erase'), item(102, 2, 'erase')];
    expect(shownInk(strokes, changes, items).map((s) => s.stroke.id)).toEqual([]);
    changes.set(id(102), { ...changes.get(id(102))!, applied: false });
    expect(shownInk(strokes, changes, items).map((s) => s.stroke.id)).toEqual([id(2)]);
    changes.set(id(103), { ...changes.get(id(103))!, applied: false });
    expect(shownInk(strokes, changes, items).map((s) => s.stroke.id)).toEqual([id(1), id(2)]);
  });
  it('an erase that arrived before its stroke still erases it; a cleared stroke never shows', () => {
    const changes = new Map([change(100, true), change(102, true)]);
    expect(shownInk([stroke(1, 100)], changes, [item(102, 1, 'erase')])).toEqual([]);
    expect(shownInk([stroke(1, 100, { cleared: true })], new Map([change(100, true)]), [])).toEqual([]);
  });
  it('is anchored where written, or to the applied keep with the highest version (ties: the change made last)', () => {
    const changes = new Map([change(100, true), change(110, true, 1), change(111, true, 2), change(112, true, 3), change(113, false, 4)]);
    const s = [stroke(1, 100)];
    expect(shownInk(s, changes, [])[0]!.anchor).toEqual({ version: 3, print: 'b1:old' });
    const items = [item(110, 1, 'keep', 5, 'b1:five'), item(111, 1, 'keep', 4, 'b1:four'), item(112, 1, 'keep', 5, 'b1:five-later'), item(113, 1, 'keep', 9, 'b1:undone')];
    expect(shownInk(s, changes, items)[0]!.anchor).toEqual({ version: 5, print: 'b1:five-later' });
    // A keep below the version it was written on does not take it back (L4).
    expect(shownInk([stroke(2, 100, { topicVersion: 6, blockPrint: 'b1:six' })], changes, [item(110, 2, 'keep', 5, 'b1:five')])[0]!.anchor).toEqual({ version: 6, print: 'b1:six' });
    expect(inkFits({ version: 5, print: 'b1:x' }, 'b1:x')).toBe(true);
    expect(inkFits({ version: 5, print: 'b1:x' }, 'b1:y')).toBe(false);
    expect(inkFits({ version: 5, print: 'b1:x' }, undefined)).toBe(false);
  });
  it('highlights hidden by applied changes only', () => {
    const changes = new Map([change(100, true), change(101, false)]);
    expect([...hiddenHighlights(changes, [item(100, 7, 'hide'), item(101, 8, 'hide'), item(100, 9, 'erase')])]).toEqual([id(7)]);
  });
});

const blocks: BlocksAt = {
  known: true,
  blocks: new Map([
    ['b-t', { type: 'text', print: 'b1:text', section: 'h', after: 'h' }],
    ['b-img', { type: 'image', print: 'b1:img', section: 'h', after: 'b-t' }],
  ]),
};
const empty: InkState = { shown: { strokes: 0, points: 0 }, stored: 0, pending: 0, strokeIds: new Set(), noteOf: new Map(), blockOf: new Map() };
const add = (n: number, extra: Record<string, unknown> = {}) => ({ id: id(n), block: 'b-t', tool: 'pen', colour: 'ink', size: 20, space: 'px', points: pts(), ...extra }) as NonNullable<InkChangeBody['add']>[number];
const body = (b: Partial<InkChangeBody>): InkChangeBody => ({ topic: 'fuo', version: 3, step: 1, frame, ...b });

describe('a change’s first arrival', () => {
  it('keeps strokes on blocks the version has, with that version’s print, section and block before; points spelled once', () => {
    const j = judgeChange(id(100), body({ add: [add(1), add(2, { block: 'b-img', space: 'box' })] }), blocks, empty, T0);
    expect(j.dropped).toEqual([]);
    expect(j.add.map((s) => [s.id, s.block, s.blockPrint, s.section, s.after, s.topicVersion, s.pointCount, s.changeId])).toEqual([
      [id(1), 'b-t', 'b1:text', 'h', 'h', 3, 3, id(100)],
      [id(2), 'b-img', 'b1:img', 'h', 'b-t', 3, 3, id(100)],
    ]);
    expect(j.add[0]!.points).toBe(pts());
  });
  it('drops in order: noteChanged, already, place, space, invalid, limit', () => {
    expect(judgeChange(id(100), body({ add: [add(1)] }), { known: false, blocks: new Map() }, empty, T0).dropped).toEqual([{ id: id(1), why: 'noteChanged' }]);
    const state = { ...empty, strokeIds: new Set([id(1)]) };
    const j = judgeChange(id(100), body({ add: [add(1), add(2, { block: 'b-gone' }), add(3, { space: 'box' }), add(4, { block: 'b-img' }), add(5, { points: 'AQ' }), add(6, { points: encodeInkPoints([{ x: 99999, y: 0 }]) })] }), blocks, state, T0);
    expect(j.dropped).toEqual([
      { id: id(1), why: 'already' },
      { id: id(2), why: 'place' },
      { id: id(3), why: 'space' },
      { id: id(4), why: 'space' },
      { id: id(5), why: 'invalid' },
      { id: id(6), why: 'invalid' },
    ]);
    expect(j.add).toEqual([]);
  });
  it('judges a wide block’s points against its own drawn width, other blocks against the column’s (5a review H1)', () => {
    const far = add(1, { points: encodeInkPoints([{ x: 99_999, y: 0 }]) });
    const wide = { ...frame, blockWidths: { 'b-t': 6000 } };
    expect(judgeChange(id(100), body({ frame, add: [far] }), blocks, empty, T0).dropped).toEqual([{ id: id(1), why: 'invalid' }]);
    expect(judgeChange(id(100), body({ frame: wide, add: [far] }), blocks, empty, T0).dropped).toEqual([]);
    const img = add(2, { block: 'b-img', space: 'box', points: encodeInkPoints([{ x: 99_999, y: 0 }]) });
    expect(judgeChange(id(100), body({ frame: wide, add: [img] }), blocks, empty, T0).dropped).toEqual([{ id: id(2), why: 'invalid' }]);
  });
  it('keeps a margin note with its side, beside any block (a picture too, in px); its x judged against the column’s width (R1-183)', () => {
    const wide = { ...frame, blockWidths: { 'b-t': 6000 } };
    const right = add(1, { side: 'right', points: encodeInkPoints([{ x: 900, y: 0 }]) });
    const besidePicture = add(2, { block: 'b-img', side: 'left', points: encodeInkPoints([{ x: -5000, y: 40 }]) });
    const pastColumn = add(3, { side: 'right', points: encodeInkPoints([{ x: 12_001, y: 0 }]) });
    const boxSide = add(4, { block: 'b-img', space: 'box', side: 'left' });
    const j = judgeChange(id(100), body({ frame: wide, add: [right, besidePicture, pastColumn, boxSide, add(5)] }), blocks, empty, T0);
    expect(j.add.map((s) => [s.id, s.block, s.space, s.side])).toEqual([[id(1), 'b-t', 'px', 'right'], [id(2), 'b-img', 'px', 'left'], [id(5), 'b-t', 'px', null]]);
    // Past two columns beyond its edge is out even on a block drawn wider: a margin note is measured from the column edge.
    expect(j.dropped).toEqual([{ id: id(3), why: 'invalid' }, { id: id(4), why: 'space' }]);
  });
  it('a left note in a wide window’s margin, past the column bounds’ −w, is kept; past two columns it is invalid (R1-183 m2)', () => {
    const justPast = add(1, { side: 'left', points: encodeInkPoints([{ x: -6_001, y: 0 }]) });
    const atReach = add(2, { side: 'left', points: encodeInkPoints([{ x: -12_000, y: 0 }, { x: 18_000, y: 10 }]) });
    const pastReach = add(3, { side: 'left', points: encodeInkPoints([{ x: -12_001, y: 0 }]) });
    const rightAcross = add(4, { side: 'right', points: encodeInkPoints([{ x: -18_000, y: 0 }]) });
    const rightPast = add(5, { side: 'right', points: encodeInkPoints([{ x: -18_001, y: 0 }]) });
    const columnPast = add(6, { points: encodeInkPoints([{ x: -6_001, y: 0 }]) });
    const j = judgeChange(id(100), body({ add: [justPast, atReach, pastReach, rightAcross, rightPast, columnPast] }), blocks, empty, T0);
    expect(j.add.map((s) => s.id)).toEqual([id(1), id(2), id(4)]);
    expect(j.dropped).toEqual([{ id: id(3), why: 'invalid' }, { id: id(5), why: 'invalid' }, { id: id(6), why: 'invalid' }]);
  });
  it('a change from an app that sends no side is the same change as before (its body names no side)', () => {
    expect(changeBodyKey(body({ add: [add(1)] }))).not.toContain('side');
    expect(changeBodyKey(body({ add: [add(1, { side: 'left' })] }))).not.toBe(changeBodyKey(body({ add: [add(1)] })));
  });
  it('the note’s limits: shown strokes, shown points and stored strokes; the change’s own points', () => {
    const near = (s: Partial<InkState>) => judgeChange(id(100), body({ add: [add(1), add(2)] }), blocks, { ...empty, ...s }, T0).dropped;
    expect(near({ shown: { strokes: 1499, points: 0 } })).toEqual([{ id: id(2), why: 'limit' }]);
    expect(near({ shown: { strokes: 0, points: 299_997 } })).toEqual([{ id: id(2), why: 'limit' }]);
    expect(near({ stored: 2999 })).toEqual([{ id: id(2), why: 'limit' }]);
    const big = encodeInkPoints(Array.from({ length: 2000 }, (_, i) => ({ x: i % 50, y: i })));
    const many = Array.from({ length: 11 }, (_, i) => add(i + 1, { points: big }));
    expect(judgeChange(id(100), body({ add: many }), blocks, empty, T0).dropped).toEqual([{ id: id(11), why: 'invalid' }]);
  });
  it('erases and hides what is hers on this note or not seen yet; her ink elsewhere is notFound', () => {
    const state = { ...empty, noteOf: new Map([[id(1), 'fuo'], [id(2), 'aki'], [id(7), 'aki']]) };
    const j = judgeChange(id(100), body({ erase: [id(1), id(2), id(3)], hide: [id(7), id(8)] }), { known: false, blocks: new Map() }, state, T0);
    expect(j.items.map((i) => [i.kind, i.targetId])).toEqual([['erase', id(1)], ['erase', id(3)], ['hide', id(8)]]);
    expect(j.dropped).toEqual([{ id: id(2), why: 'notFound' }, { id: id(7), why: 'notFound' }]);
  });
  it('ids not seen yet are kept up to the note’s pending limit, then drop as notFound; ids of hers on the note always count', () => {
    const state = { ...empty, pending: INK_PENDING_MAX - 1, noteOf: new Map([[id(1), 'fuo']]) };
    const j = judgeChange(id(100), body({ erase: [id(1), id(2), id(3)], hide: [id(4)] }), blocks, state, T0);
    expect(j.items.map((i) => i.targetId)).toEqual([id(1), id(2)]);
    expect(j.dropped).toEqual([{ id: id(3), why: 'notFound' }, { id: id(4), why: 'notFound' }]);
  });
  it('keeps her strokes where their block is now, against the version on screen', () => {
    const state = { ...empty, noteOf: new Map([[id(1), 'fuo'], [id(2), 'fuo'], [id(3), 'aki']]), blockOf: new Map([[id(1), 'b-t'], [id(2), 'b-gone'], [id(3), 'b-t']]) };
    const j = judgeChange(id(100), body({ version: 5, keep: [id(1), id(2), id(3), id(4)] }), blocks, state, T0);
    expect(j.items).toEqual([{ changeId: id(100), targetId: id(1), kind: 'keep', version: 5, print: 'b1:text' }]);
    expect(j.dropped).toEqual([{ id: id(2), why: 'place' }, { id: id(3), why: 'notFound' }, { id: id(4), why: 'notFound' }]);
    expect(judgeChange(id(100), body({ keep: [id(1)] }), { known: false, blocks: new Map() }, state, T0).dropped).toEqual([{ id: id(1), why: 'noteChanged' }]);
  });
});

describe('what a change costs the guard', () => {
  it('100 a change, 10 an id named, 1 a point added', () => {
    expect(inkChangeCost({ topic: 'fuo', step: 2, applied: false }, 0)).toBe(100);
    expect(inkChangeCost(body({ add: [add(1), add(2)], erase: [id(3)], hide: [id(4)], keep: [id(5)] }), 6)).toBe(100 + 50 + 6);
  });
});

describe('the body that names a change', () => {
  it('reads a frame’s drawn widths in one order, so a queue spelled again is the same change (5a review L3)', () => {
    const a = changeBodyKey(body({ frame: { ...frame, blockWidths: { 'b-t': 900, 'b-img': 700 } }, add: [add(1), add(2, { block: 'b-img', space: 'box' })] }));
    const b = changeBodyKey(body({ frame: { ...frame, blockWidths: { 'b-img': 700, 'b-t': 900 } }, add: [add(1), add(2, { block: 'b-img', space: 'box' })] }));
    expect(a).toBe(b);
  });
  it('leaves out step and applied; a bare Undo has none', () => {
    const b = body({ erase: [id(1)] });
    expect(changeBodyKey({ ...b, step: 7 })).toBe(changeBodyKey(b));
    expect(changeBodyKey({ ...b, step: 2, applied: false })).toBe(changeBodyKey(b));
    expect(changeBodyKey({ ...b, erase: [id(2)] })).not.toBe(changeBodyKey(b));
    expect(changeBodyKey({ topic: 'fuo', step: 2, applied: false })).toBeNull();
  });
});
