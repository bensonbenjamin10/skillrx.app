import type { TopicRead } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { sourceOf, sourceSide } from './source';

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
  concepts: [{ slug: 'c1', home: { topic: 'ie', block: 'b3' } }, { slug: 'hacek', home: { topic: 'fuo', block: 'x9' } }],
} as unknown as TopicRead;

describe('the source block beside a recall card (board "Recall, tablet")', () => {
  it('a block card: its own block, kind and section, page and words', () => {
    expect(sourceOf(topic, { source: { kind: 'block', id: 'b1' } })).toEqual({
      block: 'b1',
      label: 'Pearl · Organisms',
      section: 'Organisms',
      kind: 'Pearl',
      page: 'H21 p.1045',
      text: [{ text: 'Any ' }, { text: 'S. gallolyticus', italic: true }, { text: ' bacteraemia earns a colonoscopy.' }],
    });
    expect(sourceOf(topic, { source: { kind: 'block', id: 'b3' } })).toMatchObject({ label: 'Where people go wrong · Organisms', page: null, text: [{ text: 'Culture-negative. ', bold: true }, { text: 'Think HACEK.' }] });
  });
  it('a written card: its source block; a question: the block that teaches it; before any heading, the topic', () => {
    expect(sourceOf(topic, { source: { kind: 'card', id: 'c1' } })).toMatchObject({ label: 'Mnemonic · Organisms', text: [{ text: 'HACEK: ', bold: true }, { text: 'Haemophilus, …' }] });
    expect(sourceOf(topic, { source: { kind: 'question', id: 'q' } })?.label).toBe('Pearl · Organisms');
    expect(sourceOf(topic, { source: { kind: 'block', id: 'b0' } })?.label).toBe('Pearl · Infective endocarditis');
  });
  it('a concept card: the block its concept is taught in, even when its slug is a written card id', () => {
    expect(sourceOf(topic, { source: { kind: 'card', id: 'c1' }, concept: 'c1' })?.label).toBe('Where people go wrong · Organisms');
    expect(sourceOf(topic, { source: { kind: 'card', id: 'hacek' }, concept: 'hacek' })).toBeNull();
    expect(sourceOf(topic, { source: { kind: 'card', id: 'gone' }, concept: 'gone' })).toBeNull();
  });
  it('a source the live note no longer has: none (the card keeps its own faces)', () => {
    expect(sourceOf(topic, { source: { kind: 'block', id: 'gone' } })).toBeNull();
  });
});

describe('the source column on the question side (review of revision 2, H1)', () => {
  const view = sourceOf(topic, { source: { kind: 'block', id: 'b1' } })!;
  it('before the answer: only the topic and the way into the note, never the block that answers the card', () => {
    expect(sourceSide({ state: 'ready', view }, false)).toEqual({ kind: 'topic' });
    expect(sourceSide({ state: 'loading' }, false)).toEqual({ kind: 'topic' });
    expect(JSON.stringify(sourceSide({ state: 'ready', view }, false))).not.toContain('colonoscopy');
  });
  it('once the answer shows: the block, its bones while the note loads, the topic when the note no longer has it', () => {
    expect(sourceSide({ state: 'ready', view }, true)).toEqual({ kind: 'block', view });
    expect(sourceSide({ state: 'loading' }, true)).toEqual({ kind: 'loading' });
    expect(sourceSide({ state: 'none' }, true)).toEqual({ kind: 'topic' });
  });
});
