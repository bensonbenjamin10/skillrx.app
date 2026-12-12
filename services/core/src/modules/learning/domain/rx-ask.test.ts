import type { RxAnswer } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { askPassages, COMPARE_MARKS_MAX, type KeptAnswer, MARKS_MAX, type PlaceOf, type ReadPassage, readingOf, replyText, toAnswer, toNotInNote, withheld } from './rx-ask';

const cap = { slug: 'cap', title: 'Community-acquired pneumonia' };
const ie = { slug: 'ie', title: 'Infective endocarditis' };
const p = (over: Partial<ReadPassage>): ReadPassage => ({ topic: cap, open: true, block: 'b-x', part: null, blockType: 'text', section: 'Diagnosis › Chest film', text: 't', selected: false, media: null, ...over });
const passages: ReadPassage[] = [
  p({ block: 'b-row', part: 'r2', blockType: 'table', selected: true }),
  p({ block: 'b-text' }),
  p({ block: 'b-film', blockType: 'labelled-image', media: { kind: 'labels', labels: [{ id: 'l-hf', text: 'Horizontal fissure' }] } }),
  p({ block: 'b-video', blockType: 'video', section: 'Procedures', media: { kind: 'video', title: 'TEE', durationSec: 372, chapters: [{ id: 'c2', number: 2, title: 'The vegetation', from: 42, to: 90 }] } }),
  p({ topic: ie, open: false, block: 'b-duke', section: 'Diagnosis › Duke criteria' }),
  p({ topic: ie, open: false, block: 'b-top', section: null }),
];
const place: PlaceOf = (block, part, quote) => (block === 'b-gone' ? null : { part, cell: part ? 1 : null, range: quote ? [0, quote.length] : null });
const kept = (over: Partial<KeptAnswer>): KeptAnswer => ({ lead: 'Lead.', points: [], compare: null, show: null, askNext: [], ...over });

describe('what the model is given and what the wait shows', () => {
  it('keys passages p1…pN and lists a media passage\'s items', () => {
    const out = askPassages(passages);
    expect(out.map((x) => x.key)).toEqual(['p1', 'p2', 'p3', 'p4', 'p5', 'p6']);
    expect([out[0]!.selected, out[2]!.items, out[3]!.items, out[4]!.note]).toEqual([true, ['Horizontal fissure'], ['The vegetation'], 'Infective endocarditis']);
    expect(JSON.stringify(out)).not.toContain('b-row');
  });
  it('names each section once, in the order read, the selected line first', () => {
    expect(readingOf(passages, 3)).toEqual([
      { topic: cap, section: 'Chest film', what: 'table' },
      { topic: cap, section: 'Procedures', what: 'video' },
      { topic: ie, section: 'Duke criteria', what: 'text' },
    ]);
  });
});

describe('the answer as sent', () => {
  it('numbers marks in answer order, only in the open note, one number per place', () => {
    const a = toAnswer(
      kept({
        points: [
          { text: 'Line one.', key: 'p1', quote: 'right upper lobe', label: 'Where it is' },
          { text: 'Same place.', key: 'p1', quote: 'right upper lobe', label: 'Again' },
          { text: 'From another note.', key: 'p5', quote: 'two major', label: 'Duke' },
          { text: 'Whole block.', key: 'p2', quote: null, label: 'The rule' },
        ],
        askNext: ['What next?'],
      }),
      passages,
      place,
    );
    expect(a.marks).toEqual([
      { n: 1, block: 'b-row', part: 'r2', cell: 1, range: [0, 16], label: 'Where it is' },
      { n: 2, block: 'b-text', part: null, cell: null, range: null, label: 'The rule' },
    ]);
    expect(a.parts.map((x) => (x.type === 'point' ? x.mark : 'x'))).toEqual([1, 1, null, 2]);
    expect(a.sources).toEqual([{ topic: cap, label: 'Chest film', block: 'b-row' }, { topic: ie, label: 'Duke criteria', block: 'b-duke' }]);
    expect(a.askNext).toEqual(['What next?']);
  });
  it('puts a comparison first with a mark per cell that rests on the open note', () => {
    const a = toAnswer(kept({ compare: { columns: ['Lobar', 'Atypical'], rows: [{ label: 'Film', cells: [{ text: 'Consolidation', key: 'p1' }, { text: 'Patchy', key: null }] }, { label: 'Onset', cells: [{ text: 'Sudden', key: 'p5' }, { text: 'Slow', key: 'p2' }] }] }, points: [{ text: 'So.', key: 'p2', quote: null, label: 'x' }] }), passages, place);
    expect(a.parts[0]).toEqual({ type: 'compare', columns: ['Lobar', 'Atypical'], rows: [{ label: 'Film', cells: [{ text: 'Consolidation', mark: 1 }, { text: 'Patchy', mark: null }] }, { label: 'Onset', cells: [{ text: 'Sudden', mark: null }, { text: 'Slow', mark: 2 }] }] });
    expect(a.marks.map((m) => m.label)).toEqual(['Lobar: Film', 'Atypical: Onset']);
    expect(a.parts[1]).toEqual({ type: 'point', text: 'So.', mark: 2 });
  });
  it('shows a label of the note\'s own picture, or a chapter of its video, and nothing it cannot find', () => {
    const point = { text: 'See it.', key: 'p2', quote: null, label: 'x' };
    expect(toAnswer(kept({ points: [point], show: { key: 'p3', item: 'horizontal fissure' } }), passages, place).parts.at(-1)).toEqual({ type: 'label', block: 'b-film', label: 'l-hf', text: 'Horizontal fissure' });
    const clip = toAnswer(kept({ points: [point], show: { key: 'p4', item: 'The vegetation' } }), passages, place);
    expect(clip.parts.at(-1)).toEqual({ type: 'clip', block: 'b-video', title: 'TEE', chapter: { id: 'c2', number: 2, title: 'The vegetation' }, from: 42, to: 90, durationSec: 372 });
    expect(clip.sources.map((s) => s.label)).toEqual(['Chest film', 'Procedures']);
    expect(toAnswer(kept({ points: [point], show: { key: 'p3', item: 'Left lung' } }), passages, place).parts).toHaveLength(1);
    expect(toAnswer(kept({ points: [point], show: { key: 'p5', item: 'x' } }), passages, place).parts).toHaveLength(1);
  });
  it('stops at the most marks and skips a block that is no longer there', () => {
    const many = passages.slice(0, 1).flatMap(() => Array.from({ length: MARKS_MAX + 2 }, (_, i) => ({ text: `Line ${i}.`, key: 'p1', quote: 'x'.repeat(i + 1), label: `L${i}` })));
    const a = toAnswer(kept({ points: many }), passages, place);
    expect(a.marks).toHaveLength(MARKS_MAX);
    expect(a.parts.slice(-2).map((x) => x.type === 'point' && x.mark)).toEqual([null, null]);
    const gone = toAnswer(kept({ points: [{ text: 'x', key: 'p1', quote: null, label: 'x' }] }), [p({ block: 'b-gone' })], place);
    expect([gone.marks, gone.sources.length]).toEqual([[], 1]);
  });
  it('a comparison takes only some of the marks, so the lines after it keep theirs', () => {
    const rows = Array.from({ length: 5 }, (_, i) => ({ label: `Row ${i}`, cells: [{ text: 'a', key: 'p1' }, { text: 'b', key: 'p2' }] as [{ text: string; key: string | null }, { text: string; key: string | null }] }));
    const wide: PlaceOf = (_b, part, quote) => ({ part: `${part}-${quote ?? Math.random()}`, cell: null, range: null });
    const a = toAnswer(kept({ compare: { columns: ['A', 'B'], rows }, points: [{ text: 'So.', key: 'p2', quote: 'exact words', label: 'The rule' }] }), passages, wide);
    expect(a.marks).toHaveLength(COMPARE_MARKS_MAX + 1);
    expect(a.parts.at(-1)).toEqual({ type: 'point', text: 'So.', mark: COMPARE_MARKS_MAX + 1 });
  });
  it('a section-less passage is named by its note', () => {
    expect(toNotInNote({ missing: 'No dose.', says: 'It names the criteria.', key: 'p6' }, passages)).toEqual({ missing: 'No dose.', says: 'It names the criteria.', sources: [{ topic: ie, label: 'Infective endocarditis', block: 'b-top' }] });
    expect(toNotInNote({ missing: 'No dose.', says: 'x', key: 'p9' }, passages)).toEqual({ missing: 'No dose.', says: null, sources: [] });
  });
});

describe('an answer later', () => {
  const answer: RxAnswer = {
    lead: 'Lead.',
    parts: [
      { type: 'compare', columns: ['A', 'B'], rows: [{ label: 'Row', cells: [{ text: 'a', mark: 1 }, { text: 'b', mark: null }] }] },
      { type: 'point', text: 'Point.', mark: 2 },
      { type: 'label', block: 'b-film', label: 'l-hf', text: 'Horizontal fissure' },
      { type: 'clip', block: 'b-video', title: 'TEE', chapter: null, from: 0, to: 10, durationSec: 60 },
    ],
    marks: [{ n: 1, block: 'b', part: null, cell: null, range: null, label: 'x' }, { n: 2, block: 'b', part: null, cell: null, range: null, label: 'y' }],
    sources: [],
    askNext: [],
  };
  it('reads as plain text for a follow-up and a reviewer', () => {
    expect(replyText(answer)).toBe('Lead.\nA | B\nRow: a | b\nPoint.\nHorizontal fissure\nVideo: TEE');
    expect(replyText({ missing: 'No dose.', says: 'It names the drug.', sources: [] })).toBe('No dose. It names the drug.');
  });
  it('once the note changed, nothing in it points into the note', () => {
    const w = withheld(answer);
    expect(w.marks).toEqual([]);
    expect(w.parts).toEqual([
      { type: 'compare', columns: ['A', 'B'], rows: [{ label: 'Row', cells: [{ text: 'a', mark: null }, { text: 'b', mark: null }] }] },
      { type: 'point', text: 'Point.', mark: null },
      { type: 'text', text: 'Horizontal fissure' },
    ]);
  });
});
