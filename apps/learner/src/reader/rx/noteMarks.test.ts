import type { Span } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { OverlayMark } from '../../actions/surface';
import { cutSpans, isWhole, markKey, marksOn, markWords, ringsOn, splitMarks, startsOf, tableRings } from './noteMarks';

const mark = (n: number, anchor: OverlayMark['anchor']): OverlayMark => ({ id: `e${n}`, anchor, n, label: `Mark ${n}` });
const spans: Span[] = [{ text: 'Fever spikes, ' }, { text: 'salmon rash', bold: true }, { text: ' and high ferritin.' }];
/** Each piece as `[numbers drawn here]{marks holding it}words`. */
const words = (ps: ReturnType<typeof cutSpans>) => ps.map((p) => `${p.starts.map((m) => `[${m.n}]`).join('')}${p.marks.length > 0 ? `{${p.marks.map((m) => m.n).join(',')}}` : ''}${p.text}`);

const TYPES: Record<string, string> = { 'b-text': 'text', 'b-head': 'heading', 'b-table': 'table', 'b-list': 'list', 'b-trap': 'trap', 'b-pic': 'labelled-image' };
const typeOf = (id: string) => TYPES[id];

describe('words keep the line, whole things get a ring (board RxBlockStates)', () => {
  it('words: a range, one table cell, a list item, a whole paragraph or heading', () => {
    expect(isWhole({ block: 'b-text', range: [14, 25] }, 'text')).toBe(false);
    expect(isWhole({ block: 'b-table', part: 'r2', cell: 2 }, 'table')).toBe(false);
    expect(isWhole({ block: 'b-table', part: 'r2', cell: 2, range: [0, 5] }, 'table')).toBe(false);
    expect(isWhole({ block: 'b-list', part: 'i2' }, 'list')).toBe(false);
    expect(isWhole({ block: 'b-text' }, 'text')).toBe(false);
    expect(isWhole({ block: 'b-head' }, 'heading')).toBe(false);
    expect(isWhole({ block: 'b-trap', range: [0, 9] }, 'trap')).toBe(false);
  });

  it('whole things: a table row, a whole table, a list, a picture, a box', () => {
    expect(isWhole({ block: 'b-table', part: 'r3' }, 'table')).toBe(true);
    for (const type of ['table', 'list', 'summary', 'image', 'labelled-image', 'video', 'trap', 'pearl', 'india', 'mnemonic', 'case', 'algorithm', 'question', 'active-lesson']) expect(isWhole({ block: 'b' }, type)).toBe(true);
  });

  it('a mark on a block this doctor is not shown is neither drawn as a ring nor lost', () => {
    expect(isWhole({ block: 'b-gone' }, undefined)).toBe(false);
  });

  it('splits Rx’s marks, keeping every one', () => {
    const marks = [mark(1, { block: 'b-text', range: [14, 25] }), mark(2, { block: 'b-table', part: 'r2', cell: 2, range: [0, 5] }), mark(3, { block: 'b-trap', range: [0, 9] }), mark(4, { block: 'b-table', part: 'r3' }), mark(5, { block: 'b-table' })];
    const { words: w, whole } = splitMarks(marks, typeOf);
    expect(w.map((m) => m.n)).toEqual([1, 2, 3]);
    expect(whole.map((m) => m.n)).toEqual([4, 5]);
  });
});

describe('ringsOn: the marks on one whole thing', () => {
  const whole = [mark(5, { block: 'b-table' }), mark(4, { block: 'b-table', part: 'r3' }), mark(6, { block: 'b-list' }), mark(7, { block: 'b-table', part: 'r3' })];

  it('a row has its own marks, the table its own (one inside the other, each keeps its place)', () => {
    expect(ringsOn({ block: 'b-table', part: 'r3' }, whole, 4)).toEqual([{ n: 4, key: 'b-table|r3||', on: true }, { n: 7, key: 'b-table|r3||', on: false }]);
    expect(ringsOn({ block: 'b-table' }, whole, 4)).toEqual([{ n: 5, key: 'b-table|||', on: false }]);
    expect(ringsOn({ block: 'b-table', part: 'r1' }, whole, 4)).toEqual([]);
    expect(ringsOn({ block: 'b-other' }, whole, 4)).toEqual([]);
  });

  it('one ring at a time: only the step Rx is on; before the walk starts every whole thing waits', () => {
    expect(whole.flatMap((m) => ringsOn({ block: m.anchor.block, part: m.anchor.part }, [m], 5)).filter((r) => r.on).map((r) => r.n)).toEqual([5]);
    expect(whole.flatMap((m) => ringsOn({ block: m.anchor.block, part: m.anchor.part }, [m], null)).some((r) => r.on)).toBe(false);
  });
});

describe('marksOn: which of Rx’s marks on words a part of the note draws', () => {
  const marks = [mark(1, { block: 'b-text', range: [14, 25] }), mark(2, { block: 'b-table', part: 'r2', cell: 2, range: [0, 5] }), mark(5, { block: 'b-list', part: 'i2' }), mark(6, { block: 'b-table', part: 'r2', cell: 0 })];

  it('its own words, with the number', () => {
    expect(marksOn({ block: 'b-text' }, marks, null)).toEqual([{ n: 1, key: 'b-text|||14-25', on: true, range: [14, 25] }]);
    expect(marksOn({ block: 'b-table', part: 'r2', cell: 2 }, marks, null)).toMatchObject([{ n: 2, key: 'b-table|r2|2|0-5', range: [0, 5] }]);
    expect(marksOn({ block: 'b-table', part: 'r2', cell: 1 }, marks, null)).toEqual([]);
    expect(marksOn({ block: 'b-other' }, marks, null)).toEqual([]);
  });

  it('the whole of a part: a list item, the text of one table cell', () => {
    expect(marksOn({ block: 'b-list', part: 'i2' }, marks, null)).toMatchObject([{ n: 5, range: null }]);
    expect(marksOn({ block: 'b-list', part: 'i1' }, marks, null)).toEqual([]);
    expect(marksOn({ block: 'b-table', part: 'r2', cell: 0 }, marks, null)).toMatchObject([{ n: 6, range: null }]);
  });

  it('a part inside a whole thing Rx marked draws nothing of that mark: the ring says it', () => {
    const { words: w } = splitMarks([mark(3, { block: 'b-table', part: 'r3' }), mark(4, { block: 'b-list' })], typeOf);
    expect(marksOn({ block: 'b-table', part: 'r3', cell: 0 }, w, null)).toEqual([]);
    expect(marksOn({ block: 'b-list', part: 'i1' }, w, null)).toEqual([]);
  });

  it('while Rx walks, only the step it is on is lit; before the walk every mark on words is', () => {
    expect(marksOn({ block: 'b-text' }, marks, 2)[0]!.on).toBe(false);
    expect(marksOn({ block: 'b-text' }, marks, 1)[0]!.on).toBe(true);
    expect(marksOn({ block: 'b-text' }, marks, null)[0]!.on).toBe(true);
  });

  it('names a mark by its place and words', () => {
    expect(markKey({ block: 'b', part: 'r2', cell: 0, range: [3, 9] })).toBe('b|r2|0|3-9');
    expect(markKey({ block: 'b' })).toBe('b|||');
  });
});

describe('cutSpans: a part’s runs, cut where the marks are', () => {
  const m = (n: number, range: [number, number] | null) => ({ n, key: `k${n}`, on: true, range });

  it('cuts inside and across runs, keeping each run’s own look and every character once', () => {
    const pieces = cutSpans(spans, [m(1, [6, 20])]);
    expect(words(pieces)).toEqual(['Fever ', '[1]{1}spikes, salmon', ' rash and high ferritin.']);
    expect(pieces[1]!.spans).toEqual([{ text: 'spikes, ' }, { text: 'salmon', bold: true }]);
    expect(pieces[2]!.spans[0]).toEqual({ text: ' rash', bold: true });
    expect(pieces.map((p) => p.text).join('')).toBe(spans.map((s) => s.text).join(''));
  });

  it('a mark without a range takes the whole part', () => {
    expect(words(cutSpans(spans, [m(2, null)]))).toEqual(['[2]{2}Fever spikes, salmon rash and high ferritin.']);
  });

  it('begins a mark at its first word: a space it opens on is a piece of its own, with no number', () => {
    // "Fever spikes, salmon rash and high ferritin.": 13 is the space before "salmon".
    expect(words(cutSpans(spans, [m(1, [13, 25])]))).toEqual(['Fever spikes,', '{1} ', '[1]{1}salmon rash', ' and high ferritin.']);
    // A mark that is only spaces still has its step.
    expect(words(cutSpans(spans, [m(1, [13, 14])]))).toEqual(['Fever spikes,', '[1]{1} ', 'salmon rash and high ferritin.']);
  });

  it('two marks in one part, in the order of their words', () => {
    expect(words(cutSpans(spans, [m(2, [30, 43]), m(1, [0, 5])]))).toEqual(['[1]{1}Fever', ' spikes, salmon rash and ', '[2]{2}high ferritin', '.']);
  });

  it('marks that overlap are both drawn: every mark has words to light and its number once, where it begins', () => {
    expect(words(cutSpans(spans, [m(1, [0, 12]), m(2, [6, 20])]))).toEqual(['[1]{1}Fever ', '[2]{1,2}spikes', '{2}, salmon', ' rash and high ferritin.']);
    // A quote inside a part that is marked whole, whichever has the lower number.
    expect(words(cutSpans(spans, [m(1, [6, 12]), m(2, null)]))).toEqual(['[2]{2}Fever ', '[1]{1,2}spikes', '{2}, salmon rash and high ferritin.']);
    expect(words(cutSpans(spans, [m(1, null), m(2, [0, 5])]))).toEqual(['[1][2]{1,2}Fever', '{1} spikes, salmon rash and high ferritin.']);
    // The same words marked twice.
    expect(words(cutSpans(spans, [m(1, [0, 5]), m(2, [0, 5])]))).toEqual(['[1][2]{1,2}Fever', ' spikes, salmon rash and high ferritin.']);
    for (const marks of [[m(1, [0, 12]), m(2, [6, 20])], [m(1, [6, 12]), m(2, null)], [m(3, [2, 9]), m(1, [4, 30]), m(2, [0, 43])]]) {
      const pieces = cutSpans(spans, marks);
      expect(pieces.map((p) => p.text).join('')).toBe(spans.map((s) => s.text).join(''));
      for (const mk of marks) {
        expect(pieces.filter((p) => p.starts.includes(mk))).toHaveLength(1);
        expect(pieces.some((p) => p.marks.includes(mk))).toBe(true);
      }
    }
  });

  it('a range past the text is cut to it; one with no words of this text draws nothing', () => {
    expect(words(cutSpans([{ text: 'Short.' }], [m(1, [2, 400])]))).toEqual(['Sh', '[1]{1}ort.']);
    expect(words(cutSpans([{ text: 'Short.' }], [m(1, [40, 60])]))).toEqual(['Short.']);
  });
});

describe('tableRings: a table’s own ring and its rows’ rings', () => {
  const r = (n: number, part = '') => ({ n, key: `b-table|${part}||`, on: false });
  it('rows the table has keep their rings, and the same maps come back untouched', () => {
    const table = [r(1)];
    const rows = new Map([['r2', [r(2, 'r2')]]]);
    const out = tableRings(table, rows, ['r1', 'r2']);
    expect(out.table).toBe(table);
    expect(out.rows).toBe(rows);
  });

  it('a mark on a row this table does not have is shown round the whole table, in the order of the numbers', () => {
    const out = tableRings([r(3)], new Map([['gone', [r(1, 'gone')]], ['r2', [r(2, 'r2')]]]), ['r1', 'r2']);
    expect(out.table.map((m) => m.n)).toEqual([1, 3]);
    expect([...out.rows.keys()]).toEqual(['r2']);
  });
});

describe('startsOf: where each mark begins, for the apps to find its line', () => {
  const m = (n: number, range: [number, number] | null) => ({ n, key: `k${n}`, on: true, range });

  it('counts to the mark’s first word, past a space its range opens on', () => {
    const pieces = cutSpans([{ text: 'Fever spikes, ' }, { text: 'salmon rash', bold: true }, { text: ' and high ferritin.' }], [m(1, [13, 25]), m(2, [30, 43])]);
    expect(startsOf(pieces)).toEqual([
      { n: 1, key: 'k1', at: 14, words: 'salmon rash' },
      { n: 2, key: 'k2', at: 30, words: 'high ferritin' },
    ]);
  });

  it('reads a long mark by its first words', () => {
    expect(markWords('  Exclude infection and lymphoma (nodes, LDH, imaging, a biopsy if anything is enlarged)')).toBe('Exclude infection and lymphoma (nodes, LDH, ima…');
    expect(markWords('salmon   rash')).toBe('salmon rash');
  });
});
