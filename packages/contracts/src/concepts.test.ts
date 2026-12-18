import { describe, expect, it } from 'vitest';
import { conceptSpans, RecallCard, TopicDocument, TopicLearningState, TopicRead, type TopicDocumentInput } from './index';

/** A small valid document (fictional words, not medical content) to change one thing at a time. */
const base = (): TopicDocumentInput => ({
  schemaVersion: 2,
  topic: { slug: 't', title: 'Topic', book: 'b', chapter: 1, order: 0, highYield: false, segments: [{ segment: 'pg', minutes: 5 }, { segment: 'mbbs', minutes: 3 }] },
  source: { pages: { from: 1, to: 2 } },
  drafting: { model: 'editor', draftedAt: '2026-12-10T00:00:00Z' },
  blocks: [
    { type: 'heading', id: 'h1', level: 1, text: 'One' },
    { type: 'text', id: 'b1', content: [{ text: 'A ' }, { text: 'thing', concept: 'thing' }, { text: ' and ' }, { text: 'other', concept: 'other' }, { text: '.' }] },
    { type: 'list', id: 'l1', style: 'bullet', items: [{ id: 'i1', text: [{ text: 'third', concept: 'third' }] }, { id: 'i2', text: 'plain' }] },
    { type: 'pearl', id: 'p1', segments: ['pg'], content: 'Deep only.' },
    { type: 'heading', id: 'h2', level: 1, text: 'Two' },
    { type: 'text', id: 'b2', content: [{ text: 'thing', concept: 'thing' }] },
  ],
  concepts: [{ slug: 'thing', name: 'Thing', definition: [{ text: 'A ' }, { text: 'thing', bold: true }, { text: ' is a word.' }], block: 'b1' }],
});
type Doc = ReturnType<typeof base>;
const issues = (change: (d: Doc) => void = () => {}) => {
  const d = base();
  change(d);
  const r = TopicDocument.safeParse(d);
  return r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
};
const question = (concepts?: string[]) => ({
  id: 'q1',
  stem: 'Which?',
  options: [{ key: 'A' as const, text: 'a' }, { key: 'B' as const, text: 'b' }],
  correct: 'A' as const,
  explanation: { whyYourPickFeltRight: { B: 'b' }, whyRight: 'a', memoryCues: ['a'], allOptions: { A: 'a', B: 'b' } },
  difficulty: 'easy' as const,
  teaches: ['b1'],
  ...(concepts ? { concepts } : {}),
});

describe('concepts in the note format (R1-20, ADR-0025)', () => {
  it('a note may declare what it teaches, link concepts in its blocks, and name them on questions', () => {
    expect(issues()).toEqual([]);
    expect(issues((d) => (d.questions = [question(['thing', 'elsewhere'])]))).toEqual([]);
  });

  it('are optional, and an empty list is refused (one meaning, one hash)', () => {
    expect(issues((d) => delete d.concepts)).toEqual([]);
    const { concepts: _c, ...without } = base();
    expect('concepts' in TopicDocument.parse(without)).toBe(false);
    expect(issues((d) => (d.concepts = []))).toHaveLength(1);
    expect(issues((d) => (d.questions = [question([])]))).toHaveLength(1);
  });

  it('a declaration names a block that every doctor reads, once per slug', () => {
    expect(issues((d) => (d.concepts![0]!.block = 'nope'))).toEqual(['concepts.0.block: no block "nope" in this topic']);
    expect(issues((d) => (d.concepts![0]!.block = 'p1'))).toEqual(['concepts.0.block: "p1" is shown to some depths only; a concept is taught where every doctor reads it']);
    expect(issues((d) => d.concepts!.push({ ...d.concepts![0]!, name: 'Again' }))).toEqual(['concepts.1.slug: concept "thing" is declared more than once']);
    expect(issues((d) => d.blocks.push({ type: 'media-slot', id: 'slot', wants: 'image', brief: 'A picture to find.', teaches: 'The thing.' } as never) && (d.concepts![0]!.block = 'slot'))).toContain(
      'concepts.0.block: "slot" is a media slot; name the block that teaches it',
    );
    expect(issues((d) => (d.concepts![0]!.name = '  '))).toEqual(['concepts.0.name: a concept needs a name']);
    expect(issues((d) => (d.concepts![0]!.definition = ' '))).toEqual(['concepts.0.definition: a definition needs words']);
  });

  it('a definition is words with bold and italic, at most 200 characters, read whole', () => {
    expect(issues((d) => (d.concepts![0]!.definition = 'x'.repeat(200)))).toEqual([]);
    expect(issues((d) => (d.concepts![0]!.definition = 'x'.repeat(201)))).toEqual(['concepts.0.definition: 201 characters; a definition is read whole, so it has at most 200']);
    expect(issues((d) => (d.concepts![0]!.definition = [{ text: 'see ' }, { text: 'other', concept: 'other' }]))).toEqual([
      'concepts.0.definition.1: a definition is words with bold and italic only; take off concept',
    ]);
  });

  it('a link sits in the blocks only: a question names what it tests instead', () => {
    expect(issues((d) => (d.questions = [{ ...question(), stem: [{ text: 'thing', concept: 'thing' }] }]))).toEqual([
      'questions.0.stem.0.concept: a concept is linked in the note\'s blocks; a question names what it tests in its `concepts`',
    ]);
    expect(issues((d) => (d.cards = [{ id: 'c1', front: [{ text: 'thing', concept: 'thing' }], back: 'b', sourceBlockId: 'b1', kind: 'manual' }]))).toEqual([
      'cards.0.front.0.concept: a concept is linked in the note\'s blocks; take the link off the card',
    ]);
    expect(issues((d) => (d.questions = [question(['thing', 'thing'])]))).toEqual(['questions.0.concepts: a concept is named more than once']);
  });

  it('links are sparse: two in a part at most, a concept once per section', () => {
    expect(
      issues((d) => (d.blocks[1] = { type: 'text', id: 'b1', content: [{ text: 'a', concept: 'a' }, { text: ' ' }, { text: 'b', concept: 'b' }, { text: ' ' }, { text: 'c', concept: 'c' }] })),
    ).toEqual(['blocks.1.content.4: more than 2 concept links in one paragraph; links are kept for the few that matter']);
    // A second "thing" in section One (the list) is refused; section Two may link it again.
    expect(issues((d) => ((d.blocks[2] as { items: unknown[] }).items[1] = { id: 'i2', text: [{ text: 'thing', concept: 'thing' }] }))).toEqual([
      'blocks.2.items.1.text.0.concept: "thing" is already linked in this section; link a concept once per section',
    ]);
  });

  it('a concept twice in a section is fine when no depth reads both links', () => {
    const deep = { type: 'text' as const, id: 'deep', segments: ['pg' as const], content: [{ text: 'thing', concept: 'thing' }] };
    const light = { type: 'text' as const, id: 'light', segments: ['mbbs' as const], content: [{ text: 'thing', concept: 'thing' }] };
    // b1 (every depth) already links "thing" in section One: a depth-only second link is still refused. In section Two (b2 taken out) a pg link and an mbbs link are fine; two pg links are not.
    expect(issues((d) => d.blocks.splice(2, 0, deep))).toHaveLength(1);
    expect(issues((d) => d.blocks.splice(5, 1, { ...deep, id: 'd2' }, { ...light, id: 'l2' }))).toEqual([]);
    expect(issues((d) => d.blocks.splice(5, 1, { ...deep, id: 'd2' }, { ...deep, id: 'd3' }))).toHaveLength(1);
  });

  it('a link is found with its block, part, section and the words around it', () => {
    const doc = TopicDocument.parse({ ...base(), blocks: base().blocks.filter((b) => b.id !== 'l1') });
    expect(conceptSpans(doc).map(({ slug, blockId, part, section, text, from, to }) => ({ slug, blockId, part, section, text, from, to }))).toEqual([
      { slug: 'thing', blockId: 'b1', part: null, section: 0, text: 'A thing and other.', from: 2, to: 7 },
      { slug: 'other', blockId: 'b1', part: null, section: 0, text: 'A thing and other.', from: 12, to: 17 },
      { slug: 'thing', blockId: 'b2', part: null, section: 3, text: 'thing', from: 0, to: 5 },
    ]);
    const table = TopicDocument.parse({
      ...base(),
      concepts: undefined,
      blocks: [{ type: 'table', id: 't1', columns: ['A', 'B'], rows: [{ id: 'r1', cells: ['x', [{ text: 'y', concept: 'y' }]] }] }],
    });
    expect(conceptSpans(table)).toMatchObject([{ slug: 'y', blockId: 't1', part: 'r1', section: -1, path: ['blocks', 0, 'rows', 0, 'cells', 1, 0] }]);
  });
});

describe('concepts on the wire are optional for older builds and servers', () => {
  it('a note read, a topic state and a recall card parse without them', () => {
    const read = TopicRead.shape.concepts;
    expect(read.safeParse(undefined).success).toBe(true);
    expect(TopicLearningState.shape.concepts.safeParse(undefined).success).toBe(true);
    expect(RecallCard.shape.concept.safeParse(undefined).success).toBe(true);
  });
});
