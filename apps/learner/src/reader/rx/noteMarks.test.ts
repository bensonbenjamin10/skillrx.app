import type { Span } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import type { OverlayMark } from '../../actions/surface';
import { blockMarks, captionCarries, cutSpans, litRows, markKey, marksOn } from './noteMarks';

const mark = (n: number, anchor: OverlayMark['anchor']): OverlayMark => ({ id: `e${n}`, anchor, n, label: `Mark ${n}` });
const spans: Span[] = [{ text: 'Fever spikes, ' }, { text: 'salmon rash', bold: true }, { text: ' and high ferritin.' }];
/** Each piece as `[numbers drawn here]{marks holding it}words`. */
const words = (ps: ReturnType<typeof cutSpans>) => ps.map((p) => `${p.starts.map((m) => `[${m.n}]`).join('')}${p.marks.length > 0 ? `{${p.marks.map((m) => m.n).join(',')}}` : ''}${p.text}`);

describe('marksOn: which of Rx’s marks a part of the note draws', () => {
  const marks = [
    mark(1, { block: 'b-text', range: [14, 25] }),
    mark(2, { block: 'b-table', part: 'r2', cell: 2, range: [0, 5] }),
    mark(3, { block: 'b-table', part: 'r3' }),
    mark(4, { block: 'b-list' }),
    mark(5, { block: 'b-list', part: 'i2' }),
  ];

  it('its own words, with the number', () => {
    expect(marksOn({ block: 'b-text' }, marks, null)).toEqual([{ n: 1, key: 'b-text|||14-25', on: true, badge: true, range: [14, 25], plain: false }]);
    expect(marksOn({ block: 'b-table', part: 'r2', cell: 2 }, marks, null)).toMatchObject([{ n: 2, key: 'b-table|r2|2|0-5', badge: true, range: [0, 5] }]);
    expect(marksOn({ block: 'b-table', part: 'r2', cell: 1 }, marks, null)).toEqual([]);
    expect(marksOn({ block: 'b-other' }, marks, null)).toEqual([]);
  });

  it('a whole table row: every cell, the number on the first', () => {
    expect(marksOn({ block: 'b-table', part: 'r3', cell: 0 }, marks, null)).toMatchObject([{ n: 3, key: 'b-table|r3||', on: true, badge: true, range: null, plain: true }]);
    expect(marksOn({ block: 'b-table', part: 'r3', cell: 1 }, marks, null)).toMatchObject([{ n: 3, key: 'b-table|r3||', badge: false, range: null, plain: true }]);
  });

  it('a whole block: every part of it, the number left to the block; a part’s own mark keeps its number', () => {
    expect(marksOn({ block: 'b-list', part: 'i1' }, marks, null)).toMatchObject([{ n: 4, badge: false, range: null }]);
    expect(marksOn({ block: 'b-list', part: 'i2' }, marks, null).map((m) => [m.n, m.badge, m.plain])).toEqual([[4, false, true], [5, true, false]]);
    expect(blockMarks({ id: 'b-list', type: 'list' }, marks, null)).toMatchObject([{ n: 4, key: 'b-list|||', on: true, badge: true, range: null }]);
    expect(blockMarks({ id: 'b-text', type: 'text' }, [mark(6, { block: 'b-text' })], null)).toEqual([]);
    expect(blockMarks({ id: 'b-table', type: 'table' }, marks, null)).toEqual([]);
  });

  it('a table’s rows that a lit mark holds whole wear the tint; a mark on words of a cell tints no row', () => {
    expect([...litRows('b-table', marks, null).rows]).toEqual(['r3']);
    expect(litRows('b-table', marks, 2)).toEqual({ all: false, rows: new Set() });
    expect(litRows('b-table', [...marks, mark(6, { block: 'b-table' })], 6)).toEqual({ all: true, rows: new Set() });
    expect(litRows('b-other', marks, null)).toEqual({ all: false, rows: new Set() });
    expect(captionCarries({ type: 'table', caption: 'The four kinds' })).toBe(true);
    expect(captionCarries({ type: 'table', caption: null })).toBe(false);
    expect(captionCarries({ type: 'list' })).toBe(false);
  });

  it('while Rx walks, only the step it is on is lit', () => {
    expect(marksOn({ block: 'b-text' }, marks, 2)[0]!.on).toBe(false);
    expect(marksOn({ block: 'b-text' }, marks, 1)[0]!.on).toBe(true);
  });

  it('names a mark by its place and words', () => {
    expect(markKey({ block: 'b', part: 'r2', cell: 0, range: [3, 9] })).toBe('b|r2|0|3-9');
    expect(markKey({ block: 'b' })).toBe('b|||');
  });
});

describe('cutSpans: a part’s runs, cut where the marks are', () => {
  const m = (n: number, range: [number, number] | null, more: { badge?: boolean; plain?: boolean } = {}) => ({ n, key: `k${n}`, on: true, badge: true, range, plain: false, ...more });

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

  it('a cell of a marked row draws the row’s number only where the row says (its first cell)', () => {
    expect(words(cutSpans(spans, [m(4, null, { badge: false, plain: true })]))).toEqual(['{4}Fever spikes, salmon rash and high ferritin.']);
  });

  it('a range past the text is cut to it; one with no words of this text draws nothing', () => {
    expect(words(cutSpans([{ text: 'Short.' }], [m(1, [2, 400])]))).toEqual(['Sh', '[1]{1}ort.']);
    expect(words(cutSpans([{ text: 'Short.' }], [m(1, [40, 60])]))).toEqual(['Short.']);
  });
});
