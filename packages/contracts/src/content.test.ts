import { describe, expect, it } from 'vitest';
import { BLOCK_TYPES, documentIssues, TopicDocument, TopicDocumentShape, type TopicDocumentInput } from './index';

type Edit = (d: TopicDocumentInput & Record<string, unknown>) => void;

/** A minimal valid document (fictional, not medical content). */
const doc = (edit: Edit = () => undefined): unknown => {
  const d: TopicDocumentInput = {
    schemaVersion: 1,
    topic: { slug: 't', title: 'T', book: 'b', chapter: 1, order: 0, highYield: false, segments: [{ segment: 'pg', minutes: 5 }] },
    source: { pages: { from: 1, to: 2 } },
    drafting: { model: 'editor', draftedAt: '2026-12-10T00:00:00Z' },
    blocks: [
      { type: 'text', id: 'b1', content: 'One.' },
      { type: 'pearl', id: 'b2', content: 'Two.' },
      { type: 'question', id: 'qb', questionId: 'q1' },
    ],
    questions: [
      {
        id: 'q1',
        stem: 'Which?',
        options: [{ key: 'A', text: 'a' }, { key: 'B', text: 'b' }],
        correct: 'A',
        explanation: { whyYourPickFeltRight: { B: 'looked right' }, whyRight: 'because', memoryCues: ['cue'], allOptions: { A: 'yes', B: 'no' } },
        difficulty: 'easy',
        teaches: ['b1'],
      },
    ],
    cards: [{ id: 'c1', front: 'f', back: 'b', sourceBlockId: 'b2', kind: 'auto' }],
  };
  edit(d as never);
  return d;
};
const issues = (d: unknown) => {
  const r = TopicDocument.safeParse(d);
  return r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
};
const paths = (d: unknown) => issues(d).map((s) => s.split(':')[0]);

describe('topic document', () => {
  it('accepts a minimal valid document and turns plain strings into spans', () => {
    const r = TopicDocument.parse(doc());
    expect(r.blocks[0]).toEqual({ type: 'text', id: 'b1', content: [{ text: 'One.' }] });
    expect(r.warmup).toEqual([]);
    expect(r.questions[0]!.explanation.references).toEqual([]);
  });

  it('defines every block type canon 07 needs', () => {
    expect([...BLOCK_TYPES].sort()).toEqual(['case', 'figure', 'heading', 'india', 'list', 'mnemonic', 'pearl', 'question', 'summary', 'table', 'text', 'trap']);
  });

  it('refuses an unknown block type, a newer schema version and unknown fields', () => {
    expect(paths(doc((d) => d.blocks.push({ type: 'video', id: 'v' } as never)))).toEqual(['blocks.3.type']);
    expect(paths(doc((d) => (d.schemaVersion = 2 as never)))).toEqual(['schemaVersion']);
    expect(paths(doc((d) => ((d.blocks[0] as Record<string, unknown>).colour = 'red')))).toEqual(['blocks.0']);
  });

  it('ids are slugs and unique within their kind', () => {
    expect(paths(doc((d) => (d.blocks[0]!.id = 'Bad Id')))).toContain('blocks.0.id');
    expect(paths(doc((d) => (d.blocks[1]!.id = 'b1')))).toContain('blocks.1.id');
  });

  it('a question is never directly under the block that teaches it, nor before it', () => {
    expect(issues(doc((d) => (d.questions![0]!.teaches = ['b2'])))).toEqual([
      'blocks.2: question "q1" sits directly under "b2", which teaches it; move it one or two blocks later',
    ]);
    expect(paths(doc((d) => d.blocks.unshift(d.blocks.pop()!)))).toContain('blocks.0');
  });

  it('every wrong option explains why it felt right; every option is covered; the answer is an option', () => {
    expect(paths(doc((d) => (d.questions![0]!.explanation.whyYourPickFeltRight = {})))).toEqual(['questions.0.explanation.whyYourPickFeltRight.B']);
    expect(paths(doc((d) => (d.questions![0]!.explanation.whyYourPickFeltRight = { A: 'x', B: 'y' })))).toEqual(['questions.0.explanation.whyYourPickFeltRight.A']);
    expect(paths(doc((d) => (d.questions![0]!.explanation.allOptions = { A: 'x' })))).toEqual(['questions.0.explanation.allOptions.B']);
    expect(paths(doc((d) => (d.questions![0]!.correct = 'C')))).toContain('questions.0.correct');
  });

  it('references resolve: question blocks, taught blocks, card sources, warm-up and case steps', () => {
    expect(paths(doc((d) => ((d.blocks[2] as { questionId: string }).questionId = 'nope')))).toEqual(['blocks.2.questionId']);
    expect(paths(doc((d) => (d.cards![0]!.sourceBlockId = 'nope')))).toEqual(['cards.0.sourceBlockId']);
    expect(paths(doc((d) => (d.warmup = ['nope'])))).toEqual(['warmup.0']);
    expect(paths(doc((d) => (d.warmup = ['q1', 'q1', 'q1', 'q1'])))).toEqual(['warmup']);
    const kase = { type: 'case' as const, id: 'k', presentation: 'p', steps: [{ prompt: 'p', questionId: 'nope', reveal: 'r' }] };
    expect(paths(doc((d) => d.blocks.push(kase)))).toEqual(['blocks.3.steps.0.questionId']);
  });

  it('a table row has one cell per column; a figure is https with alt and credit; pages run forwards', () => {
    const table = { type: 'table' as const, id: 'tb', columns: ['a', 'b'], rows: [['1', '2'], ['3']] };
    expect(paths(doc((d) => d.blocks.push(table)))).toEqual(['blocks.3.rows.1']);
    const fig = { type: 'figure' as const, id: 'f', kind: 'image' as const, url: 'http://x.org/a.png', alt: 'a', credit: 'c' };
    expect(paths(doc((d) => d.blocks.push(fig)))).toEqual(['blocks.3.url']);
    expect(paths(doc((d) => (d.blocks[0]!.page = { from: 5, to: 4 })))).toEqual(['blocks.0.page.to']);
  });

  it("a block's depths are among the topic's segments", () => {
    expect(paths(doc((d) => (d.blocks[0]!.segments = ['mbbs'])))).toEqual(['blocks.0.segments.0']);
    expect(issues(doc((d) => (d.blocks[0]!.segments = ['pg'])))).toEqual([]);
  });

  it('documentIssues is the same check, usable without parsing twice', () => {
    expect(documentIssues(TopicDocumentShape.parse(doc()))).toEqual([]);
  });
});
