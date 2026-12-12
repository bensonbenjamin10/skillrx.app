import type { Block, TopicDocument } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { checkFor, locate, mediaFacts, partTexts, visibleAt } from './grounding-places';

const b = (x: unknown) => x as Block;
const text = b({ type: 'text', id: 'b-t', content: [{ text: 'A fixture is ' }, { text: 'fixed sample data', bold: true }, { text: ' that a test reads.' }] });
const table = b({ type: 'table', id: 'b-k', columns: ['Kind', 'Used for'], rows: [{ id: 'r1', cells: [[{ text: 'Fixture' }], [{ text: 'Tests' }]] }, { id: 'r2', cells: [[{ text: 'Seed' }], [{ text: 'Local databases' }]] }] });
const list = b({ type: 'list', id: 'b-l', style: 'bullet', items: [{ id: 'i1', text: [{ text: 'Write the fixture' }] }, { id: 'i2', text: [{ text: 'Read it in a test' }] }] });

describe('where a quote sits in a block', () => {
  it('counts characters in the part\'s joined spans, as the app lays them out', () => {
    expect(locate(text, null, 'fixed  sample data')).toEqual({ part: null, cell: null, range: [13, 30] });
    expect(locate(text, null, 'FIXED SAMPLE')).toEqual({ part: null, cell: null, range: [13, 25] });
  });
  it('finds the row and cell of a table, the preferred row first', () => {
    expect(locate(table, 'r2', 'Local databases')).toEqual({ part: 'r2', cell: 1, range: [0, 15] });
    expect(locate(table, 'r2', 'Tests')).toEqual({ part: 'r1', cell: 1, range: [0, 5] });
    expect(locate(list, null, 'in a test')).toEqual({ part: 'i2', cell: null, range: [8, 17] });
  });
  it('a quote that is not there, or none, lands on the preferred part without a range', () => {
    expect(locate(table, 'r2', 'not in the table')).toEqual({ part: 'r2', cell: null, range: null });
    expect(locate(text, null, null)).toEqual({ part: null, cell: null, range: null });
    expect(locate(text, null, 'a.b (c)')).toEqual({ part: null, cell: null, range: null });
  });
  it('media blocks have no text to mark', () => {
    expect(partTexts(b({ type: 'video', id: 'v', title: 'TEE', durationSec: 372, chapters: [] }))).toEqual([]);
  });
});

describe('check me, depth and media', () => {
  const doc = {
    blocks: [
      text,
      b({ type: 'question', id: 'b-q-pg', questionId: 'q1', segments: ['pg'] }),
      b({ type: 'case', id: 'b-case', title: 'c', presentation: [], steps: [{ id: 's1', prompt: [], questionId: 'q2', reveal: [] }, { id: 's2', prompt: [], questionId: 'q3', reveal: [] }] }),
    ],
    questions: [{ id: 'q1', teaches: ['b-t'] }, { id: 'q2', teaches: ['b-t'] }, { id: 'q3', teaches: ['b-l'] }],
  } as unknown as TopicDocument;
  it('offers the first question that teaches the line and that this doctor is shown', () => {
    expect(checkFor(doc, 'b-t', 'pg')).toEqual({ questionId: 'q1', block: 'b-q-pg' });
    expect(checkFor(doc, 'b-t', 'resident')).toEqual({ questionId: 'q2', block: 'b-case' });
    // A later step of a case is never offered (it builds on a reveal); a line nothing teaches offers none.
    expect(checkFor(doc, 'b-l', null)).toBeNull();
    expect(checkFor(doc, 'b-k', null)).toBeNull();
  });
  it('a block with depths is shown only at those depths; a doctor with none sees all', () => {
    expect([visibleAt(doc.blocks[1]!, 'resident'), visibleAt(doc.blocks[1]!, 'pg'), visibleAt(doc.blocks[1]!, null), visibleAt(text, 'resident')]).toEqual([false, true, true, true]);
  });
  it('gives a picture\'s labels and a video\'s chapters, numbered', () => {
    expect(mediaFacts(b({ type: 'labelled-image', id: 'i', labels: [{ id: 'l-hf', text: 'Horizontal fissure', x: 0.1, y: 0.2 }] }))).toEqual({ kind: 'labels', labels: [{ id: 'l-hf', text: 'Horizontal fissure' }] });
    expect(mediaFacts(b({ type: 'video', id: 'v', title: 'TEE', durationSec: 372, chapters: [{ id: 'c1', title: 'Probe in', from: 0, to: 42 }, { id: 'c2', title: 'The vegetation', from: 42, to: 90 }] }))).toEqual({
      kind: 'video',
      title: 'TEE',
      durationSec: 372,
      chapters: [{ id: 'c1', number: 1, title: 'Probe in', from: 0, to: 42 }, { id: 'c2', number: 2, title: 'The vegetation', from: 42, to: 90 }],
    });
    expect(mediaFacts(text)).toBeNull();
  });
});
