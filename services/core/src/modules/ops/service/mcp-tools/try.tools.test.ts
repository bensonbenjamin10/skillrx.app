import type { RxAsk } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { answerLines } from './try.tools';

const base: RxAsk = { askId: '00000000-0000-4000-8000-000000000001', state: 'reading', question: 'Why?', topic: null, version: null, reading: [], answer: null, notInNote: null, check: null, noteChanged: false, left: 29, reported: false };

describe('answerLines: an Rx answer as the card’s lines', () => {
  it('gives the lead, then each part with its mark numbers', () => {
    const lines = answerLines({
      ...base,
      state: 'answer',
      answer: {
        lead: 'Cultures come first.',
        parts: [
          { type: 'point', text: 'Three sets before antibiotics', mark: 1 },
          { type: 'text', text: 'Then the echo.' },
          { type: 'compare', columns: ['TTE', 'TEE'], rows: [{ label: 'Sensitivity', cells: [{ text: 'lower', mark: 2 }, { text: 'higher', mark: null }] }] },
          { type: 'label', block: 'b-img', label: 'Vegetation', text: 'On the mitral valve.' },
          { type: 'clip', block: 'b-vid', title: 'Echo', chapter: null, from: 10, to: 40, durationSec: 90 },
        ],
        marks: [],
        sources: [],
        askNext: [],
      },
    });
    expect(lines).toEqual(['Cultures come first.', '• Three sets before antibiotics [1]', 'Then the echo.', 'TTE | TEE', 'Sensitivity: lower [2] | higher', 'Picture label “Vegetation”: On the mitral valve.', 'Video “Echo”, 10–40 s']);
  });

  it('says what the note does not give, and nothing while Rx reads or when it failed', () => {
    expect(answerLines({ ...base, state: 'notInNote', notInNote: { missing: 'The dose in children.', says: 'Adults: 2 g.', sources: [] } })).toEqual(['Not in the note: The dose in children.', 'The note says: Adults: 2 g.']);
    expect(answerLines(base)).toEqual([]);
    expect(answerLines({ ...base, state: 'unavailable' })).toEqual([]);
  });
});
