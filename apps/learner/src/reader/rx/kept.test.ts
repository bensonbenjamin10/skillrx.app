import type { Highlight, Span } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { OverlayMark } from '../../actions/surface';
import { keptOf, keptOn, NO_KEPT } from './kept';
import { cutSpans, ringsOn, TAB, tableRings, type PartMark } from './noteMarks';

const TYPES: Record<string, string> = { 'b-text': 'text', 'b-table': 'table', 'b-list': 'list', 'b-trap': 'trap', 'b-xray': 'labelled-image' };
const typeOf = (id: string) => TYPES[id];
let seq = 0;
const hl = (anchor: Highlight['anchor'], over: Partial<Highlight> = {}): Highlight => ({ id: `h${++seq}`, anchor, origin: 'rx', askId: null, label: null, version: 3, fits: true, at: '2026-12-13T10:00:00.000Z', ...over });

describe('keptOf: the doctor’s highlights, apart by how the note draws them (board KeepLook)', () => {
  it('words are words, a whole row, table, list or box is a whole thing, a picture’s label is a label', () => {
    const k = keptOf(
      [
        hl({ block: 'b-text', range: [6, 12] }),
        hl({ block: 'b-text' }),
        hl({ block: 'b-table', part: 'r2', cell: 1 }),
        hl({ block: 'b-list', part: 'i1' }),
        hl({ block: 'b-table', part: 'r2' }),
        hl({ block: 'b-table' }),
        hl({ block: 'b-list' }),
        hl({ block: 'b-trap' }),
        hl({ block: 'b-xray', part: 'l2' }),
        hl({ block: 'b-xray' }),
      ],
      typeOf,
    );
    expect(k.words.map((x) => x.anchor)).toEqual([{ block: 'b-text', range: [6, 12] }, { block: 'b-text' }, { block: 'b-table', part: 'r2', cell: 1 }, { block: 'b-list', part: 'i1' }]);
    expect(k.whole.map((x) => x.anchor)).toEqual([{ block: 'b-table', part: 'r2' }, { block: 'b-table' }, { block: 'b-list' }, { block: 'b-trap' }, { block: 'b-xray' }]);
    expect(k.labels.map((x) => x.anchor)).toEqual([{ block: 'b-xray', part: 'l2' }]);
  });

  it('a highlight the note no longer has, or on a block this doctor is not shown, is not drawn', () => {
    expect(keptOf([hl({ block: 'b-text', range: [0, 4] }, { fits: false }), hl({ block: 'b-hidden' })], typeOf)).toBe(NO_KEPT);
  });

  it('says whether each was kept from Rx or is the doctor’s own', () => {
    expect(keptOf([hl({ block: 'b-trap' }), hl({ block: 'b-list' }, { origin: 'doctor' })], typeOf).whole.map((k) => k.rx)).toEqual([true, false]);
  });
});

describe('kept words in a part', () => {
  const { words } = keptOf([hl({ block: 'b-text', range: [6, 12] }), hl({ block: 'b-table', part: 'r2', cell: 1 }), hl({ block: 'b-table', part: 'r2', cell: 0, range: [0, 3] })], typeOf);
  const spans: Span[] = [{ text: 'Fever ' }, { text: 'spikes', bold: true }, { text: ', salmon rash.' }];
  const m = (n: number, range: [number, number] | null, on = true): PartMark => ({ n, key: `k${n}`, on, range });

  it('finds the stretches kept in this part: the same block, part and cell', () => {
    expect(keptOn({ block: 'b-text' }, words)).toEqual([[6, 12]]);
    expect(keptOn({ block: 'b-table', part: 'r2', cell: 1 }, words)).toEqual([null]);
    expect(keptOn({ block: 'b-table', part: 'r2', cell: 0 }, words)).toEqual([[0, 3]]);
    expect(keptOn({ block: 'b-table', part: 'r1', cell: 1 }, words)).toEqual([]);
  });

  it('cuts the runs at a highlight’s edges, with no mark of Rx’s on it', () => {
    expect(cutSpans(spans, [], [[6, 12]]).map((p) => [p.text, p.kept, p.marks.length])).toEqual([['Fever ', false, 0], ['spikes', true, 0], [', salmon rash.', false, 0]]);
    expect(cutSpans(spans, [], [null]).map((p) => [p.text, p.kept])).toEqual([['Fever spikes, salmon rash.', true]]);
  });

  it('Rx’s mark stays on top of the doctor’s yellow: the same words are both, and the number is drawn once', () => {
    const both = cutSpans(spans, [m(1, [6, 12])], [[6, 12]]);
    expect(both.map((p) => [p.text, p.kept, p.marks.map((x) => x.n), p.starts.map((x) => x.n)])).toEqual([['Fever ', false, [], []], ['spikes', true, [1], [1]], [', salmon rash.', false, [], []]]);
    // A highlight that covers part of a mark cuts it; the number still stands once, where the mark begins.
    const part = cutSpans(spans, [m(1, [0, 12])], [[6, 20]]);
    expect(part.map((p) => [p.text, p.kept, p.starts.length])).toEqual([['Fever ', false, 1], ['spikes', true, 0], [', salmon', true, 0], [' rash.', false, 0]]);
    expect(part.map((p) => p.text).join('')).toBe('Fever spikes, salmon rash.');
  });

  it('a highlight past the end of the text, or with no words in it, colours nothing', () => {
    expect(cutSpans([{ text: 'Short.' }], [], [[40, 60]]).map((p) => p.kept)).toEqual([false]);
    expect(cutSpans([{ text: 'Short.' }], [], [[2, 400]]).map((p) => [p.text, p.kept])).toEqual([['Sh', false], ['ort.', true]]);
  });
});

describe('a kept whole thing, with and without Rx on it', () => {
  const { whole } = keptOf([hl({ block: 'b-table', part: 'r3' }), hl({ block: 'b-trap' }, { origin: 'doctor' })], typeOf);
  const rx = (n: number, anchor: OverlayMark['anchor']): OverlayMark => ({ id: `e${n}`, anchor, n, label: null });

  it('while Rx marks it, Rx’s number stays and says it is kept', () => {
    expect(ringsOn({ block: 'b-table', part: 'r3' }, [rx(4, { block: 'b-table', part: 'r3' })], 4, whole)).toEqual([{ n: 4, key: 'b-table|r3||', on: true, kept: true }]);
    // Another row of Rx's is not the kept one.
    expect(ringsOn({ block: 'b-table', part: 'r1' }, [rx(2, { block: 'b-table', part: 'r1' })], 4, whole)).toEqual([{ n: 2, key: 'b-table|r1||', on: false }]);
  });

  it('when Rx is done, the doctor’s tab takes the number’s place', () => {
    expect(ringsOn({ block: 'b-table', part: 'r3' }, [], null, whole)).toEqual([{ n: TAB, key: 'b-table|r3||', on: false, kept: true, rx: true }]);
    expect(ringsOn({ block: 'b-trap' }, [], null, whole)).toEqual([{ n: TAB, key: 'b-trap|||', on: false, kept: true, rx: false }]);
    expect(ringsOn({ block: 'b-table' }, [], null, whole)).toEqual([]);
  });

  it('a tab never moves from a row the table lost to the table itself', () => {
    const rows = new Map([['r9', ringsOn({ block: 'b-table', part: 'r9' }, [], null, keptOf([hl({ block: 'b-table', part: 'r9' })], typeOf).whole)]]);
    expect(tableRings([], rows, ['r1', 'r2'])).toEqual({ table: [], rows: new Map() });
  });
});
