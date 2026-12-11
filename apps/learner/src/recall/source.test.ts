import type { TopicRead } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { sourceOf } from './source';

const topic = {
  topic: { slug: 'ie', title: 'Infective endocarditis', highYield: true, segments: [] },
  trust: { book: { shortLabel: 'H21' } },
  blocks: [
    { type: 'pearl', id: 'b0', content: [{ text: 'Before any section.' }] },
    { type: 'heading', id: 'h1', level: 1, text: '2 · Organisms', minutes: 4 },
    { type: 'pearl', id: 'b1', page: { from: 1045 }, content: [{ text: 'Any ' }, { text: 'S. gallolyticus', italic: true }, { text: ' bacteraemia earns a colonoscopy.' }] },
    { type: 'mnemonic', id: 'b2', mnemonic: 'HACEK', expansion: [{ text: 'Haemophilus, …' }] },
    { type: 'trap', id: 'b3', title: 'Culture-negative', content: [{ text: 'Think HACEK.' }] },
    { type: 'question', id: 'bq', questionId: 'q' },
  ],
  questions: [{ id: 'q', teaches: ['b1'] }],
  cards: [{ id: 'c1', sourceBlockId: 'b2' }],
} as unknown as TopicRead;

describe('the source block beside a recall card (board "Recall, tablet")', () => {
  it('a block card: its own block, kind and section, page and words', () => {
    expect(sourceOf(topic, { source: { kind: 'block', id: 'b1' } })).toEqual({
      label: 'PEARL · ORGANISMS',
      page: 'H21 p.1045',
      text: [{ text: 'Any ' }, { text: 'S. gallolyticus', italic: true }, { text: ' bacteraemia earns a colonoscopy.' }],
    });
    expect(sourceOf(topic, { source: { kind: 'block', id: 'b3' } })).toMatchObject({ label: 'WHERE PEOPLE GO WRONG · ORGANISMS', page: null, text: [{ text: 'Culture-negative. ', bold: true }, { text: 'Think HACEK.' }] });
  });
  it('a written card: its source block; a question: the block that teaches it; before any heading, the topic', () => {
    expect(sourceOf(topic, { source: { kind: 'card', id: 'c1' } })).toMatchObject({ label: 'MNEMONIC · ORGANISMS', text: [{ text: 'HACEK: ', bold: true }, { text: 'Haemophilus, …' }] });
    expect(sourceOf(topic, { source: { kind: 'question', id: 'q' } })?.label).toBe('PEARL · ORGANISMS');
    expect(sourceOf(topic, { source: { kind: 'block', id: 'b0' } })?.label).toBe('PEARL · INFECTIVE ENDOCARDITIS');
  });
  it('a source the live note no longer has: none (the card keeps its own faces)', () => {
    expect(sourceOf(topic, { source: { kind: 'block', id: 'gone' } })).toBeNull();
  });
});
