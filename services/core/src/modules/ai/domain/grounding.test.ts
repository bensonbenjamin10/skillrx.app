import { describe, expect, it } from 'vitest';
import { ANSWER_MAX_CHARS, fitPassages, groundedPrompt, keepGrounded, type Passage } from './grounding';

const P: Passage[] = [
  { blockId: 'b1', text: 'Duke criteria need two major criteria.', page: '1042' },
  { blockId: 'b2', text: 'Blood cultures: three sets before antibiotics.' },
];

describe('fitPassages', () => {
  it('keeps passages in order until the budget, skipping blank ones and leaving an overflowing one out whole', () => {
    const many: Passage[] = [{ blockId: 'a', text: '  ' }, { blockId: 'b', text: 'x'.repeat(40) }, { blockId: 'c', text: 'y'.repeat(40) }, { blockId: 'd', text: 'z' }];
    expect(fitPassages(many, 60).map((p) => p.blockId)).toEqual(['b']);
    expect(fitPassages(many, 100).map((p) => p.blockId)).toEqual(['b', 'c', 'd']);
  });
});

describe('groundedPrompt', () => {
  it('labels each passage with its id and page and fences the question', () => {
    const s = groundedPrompt('  What are the Duke criteria? ', P);
    expect(s).toContain('[id: b1] (p. 1042)\nDuke criteria');
    expect(s).toContain('[id: b2]\nBlood cultures');
    expect(s).toContain('"""\nWhat are the Duke criteria?\n"""');
  });
});

describe('keepGrounded', () => {
  it('keeps only citations of given passages, once each, in the model order, with their pages', () => {
    const g = keepGrounded({ answerable: true, answer: ' Two major criteria. ', citations: ['b2', 'zz', 'b1', 'b2'] }, P);
    expect(g).toEqual({ kind: 'answer', text: 'Two major criteria.', citations: [{ blockId: 'b2', page: null }, { blockId: 'b1', page: '1042' }] });
  });
  it('is not in the note when the model says so, answers blank, or cites nothing real', () => {
    expect(keepGrounded({ answerable: false, answer: 'x', citations: ['b1'] }, P)).toEqual({ kind: 'notInNote' });
    expect(keepGrounded({ answerable: true, answer: '  ', citations: ['b1'] }, P)).toEqual({ kind: 'notInNote' });
    expect(keepGrounded({ answerable: true, answer: 'Made up.', citations: ['nope'] }, P)).toEqual({ kind: 'notInNote' });
    expect(keepGrounded({ answerable: true, answer: 'Made up.', citations: [] }, P)).toEqual({ kind: 'notInNote' });
  });
  it('caps a long answer', () => {
    const g = keepGrounded({ answerable: true, answer: 'w '.repeat(1000), citations: ['b1'] }, P);
    expect(g.kind === 'answer' && g.text.length).toBe(ANSWER_MAX_CHARS);
  });
});
