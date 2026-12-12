import { describe, expect, it } from 'vitest';
import { Block, BLOCK_TYPES, documentIssues, ReadSpan, TopicDocument, topicDocument, TopicDocumentShape, TopicRead, type TopicDocumentInput } from './index';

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
    expect([...BLOCK_TYPES].sort()).toEqual(['algorithm', 'case', 'figure', 'heading', 'india', 'list', 'mnemonic', 'pearl', 'question', 'summary', 'table', 'text', 'trap']);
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

  it('rule L9 is part of the import contract: a warm-up question is asked again after the last block it teaches', () => {
    expect(issues(doc((d) => (d.warmup = ['q1'])))).toEqual([]);
    // Also taught by a block after the only re-ask: the re-ask comes too early.
    const late = (d: TopicDocumentInput) => (d.blocks.push({ type: 'text', id: 'b3', content: 'Three.' }), (d.questions![0]!.teaches = ['b1', 'b3']));
    expect(paths(doc((d) => ((d.warmup = ['q1']), late(d))))).toEqual(['warmup.0']);
    expect(issues(doc((d) => ((d.warmup = ['q1']), d.blocks.splice(2, 1))))).toEqual([expect.stringMatching(/^warmup\.0: .*not asked in the note/)]);
  });

  it('a table row has one cell per column; a figure is https with alt and credit; pages run forwards', () => {
    const table = { type: 'table' as const, id: 'tb', columns: ['a', 'b'], rows: [['1', '2'], ['3']] };
    expect(paths(doc((d) => d.blocks.push(table)))).toEqual(['blocks.3.rows.1']);
    // Row headers (R4-01): optional, off by default; a one-column table has nothing beside them.
    expect(issues(doc((d) => d.blocks.push({ ...table, rows: [['1', '2']], rowHeaders: true })))).toEqual([]);
    expect(paths(doc((d) => d.blocks.push({ ...table, columns: ['a'], rows: [['1']], rowHeaders: true })))).toEqual(['blocks.3.rowHeaders']);
    const fig = { type: 'figure' as const, id: 'f', kind: 'image' as const, url: 'http://x.org/a.png', alt: 'a', credit: 'c', sha256: 'a'.repeat(64) };
    expect(paths(doc((d) => d.blocks.push(fig)))).toEqual(['blocks.3.url']);
    expect(paths(doc((d) => d.blocks.push({ ...fig, url: 'https://upload.wikimedia.org/a.png', sha256: 'nope' })))).toEqual(['blocks.3.sha256']);
    expect(paths(doc((d) => (d.blocks[0]!.page = { from: 5, to: 4 })))).toEqual(['blocks.0.page.to']);
  });

  it('a figure loads only from an allowed asset host (Wikimedia by default), over https, without a port', () => {
    const fig = (url: string) => ({ type: 'figure' as const, id: 'f', kind: 'image' as const, url, alt: 'a', credit: 'c', sha256: 'a'.repeat(64) });
    expect(issues(doc((d) => d.blocks.push(fig('https://upload.wikimedia.org/x/a.png'))))).toEqual([]);
    expect(paths(doc((d) => d.blocks.push(fig('https://example.org/a.png'))))).toEqual(['blocks.3.url']);
    expect(paths(doc((d) => d.blocks.push(fig('https://upload.wikimedia.org:8443/a.png'))))).toEqual(['blocks.3.url']);
    const parsed = TopicDocumentShape.parse(doc((d) => d.blocks.push(fig('https://assets.example.org/a.png'))));
    expect(documentIssues(parsed, { assetHosts: ['assets.example.org'] })).toEqual([]);
    expect(topicDocument({ assetHosts: ['assets.example.org'] }).safeParse(doc((d) => d.blocks.push(fig('https://upload.wikimedia.org/a.png')))).success).toBe(false);
  });

  it('only a level-1 heading has minutes', () => {
    expect(issues(doc((d) => d.blocks.unshift({ type: 'heading', id: 'h', level: 1, text: 'One', minutes: 4 })))).toEqual([]);
    expect(paths(doc((d) => d.blocks.unshift({ type: 'heading', id: 'h', level: 2, text: 'One', minutes: 4 })))).toEqual(['blocks.0.minutes']);
  });

  it('an algorithm is a tree: branches go to a node or end in an outcome, no loops, every node reachable', () => {
    const algo = (nodes: unknown[]) => ({ type: 'algorithm' as const, id: 'al', title: 'Work-up', nodes } as never);
    const ok = [
      { id: 'n1', text: 'Fever over 3 weeks?', branches: [{ label: 'Yes', to: 'n2' }, { label: 'No', outcome: 'Not FUO' }] },
      { id: 'n2', text: 'Workup negative?', branches: [{ label: 'Yes', outcome: 'FUO' }, { label: 'No', outcome: 'Treat the cause' }] },
    ];
    expect(issues(doc((d) => d.blocks.push(algo(ok))))).toEqual([]);
    expect(paths(doc((d) => d.blocks.push(algo([{ ...ok[0], branches: [{ label: 'x', to: 'nope' }] }]))))).toEqual(['blocks.3.nodes.0.branches.0.to']);
    expect(paths(doc((d) => d.blocks.push(algo([{ ...ok[0], branches: [{ label: 'x', to: 'n1', outcome: 'y' }] }]))))).toContain('blocks.3.nodes.0.branches.0');
    expect(paths(doc((d) => d.blocks.push(algo([ok[0], { ...ok[1], branches: [{ label: 'back', to: 'n1' }] }]))))).toEqual(['blocks.3.nodes']);
    expect(paths(doc((d) => d.blocks.push(algo([{ ...ok[0], branches: [{ label: 'No', outcome: 'x' }] }, ok[1]]))))).toEqual(['blocks.3.nodes.1']);
  });

  it("a block's depths are among the topic's segments", () => {
    expect(paths(doc((d) => (d.blocks[0]!.segments = ['mbbs'])))).toEqual(['blocks.0.segments.0']);
    expect(issues(doc((d) => (d.blocks[0]!.segments = ['pg'])))).toEqual([]);
  });

  it('a section (a level-1 heading) is shown to every segment, so every doctor counts the same sections', () => {
    const heading = (extra: object) => ({ type: 'heading', id: 'h1', level: 1, text: 'Workup', ...extra });
    expect(paths(doc((d) => d.blocks.unshift(heading({ segments: ['pg'] }) as never)))).toEqual(['blocks.0.segments']);
    expect(issues(doc((d) => d.blocks.unshift(heading({}) as never)))).toEqual([]);
    expect(issues(doc((d) => d.blocks.unshift(heading({ level: 2, segments: ['pg'] }) as never)))).toEqual([]);
  });

  it('documentIssues is the same check, usable without parsing twice', () => {
    expect(documentIssues(TopicDocumentShape.parse(doc()))).toEqual([]);
  });
});

describe('additive fields: reads tolerate, authoring refuses', () => {
  /** A topic as the API serves it, with keys a later core might add (here `futureKey`) at several depths. */
  const wire = () => ({
    topic: { slug: 't', title: 'T', highYield: false, segments: [{ segment: 'pg', minutes: 5, futureKey: 1 }] },
    version: { number: 1, publishedAt: '2026-12-10T00:00:00.000Z' },
    trust: {
      book: { slug: 'b', title: 'B', edition: '1', shortLabel: 'B1' },
      chapter: { number: 1, title: 'C' },
      pages: { from: 1, to: 2, futureKey: 1 },
      guidelines: [],
      reviewedBy: 'Dr R',
      reviewedAt: '2026-12-10T00:00:00.000Z',
    },
    warmup: [],
    blocks: [
      { type: 'text', id: 'b1', content: [{ text: 'One.', futureKey: 1 }] },
      { type: 'table', id: 'b2', rowHeaders: true, futureKey: 'x', columns: ['A', 'B'], rows: [[[{ text: 'a' }], [{ text: 'b' }]]] },
    ],
    questions: [
      {
        id: 'q1',
        stem: [{ text: 'Which?' }],
        options: [{ key: 'A', text: [{ text: 'a' }], futureKey: 1 }, { key: 'B', text: [{ text: 'b' }] }],
        correct: 'A',
        explanation: { whyYourPickFeltRight: { B: [{ text: 'x' }] }, whyRight: [{ text: 'y' }], memoryCues: [[{ text: 'z' }]], allOptions: {}, references: [], futureKey: 1 },
        difficulty: 'easy',
        tags: [],
        teaches: ['b1'],
        futureKey: 1,
      },
    ],
    cards: [{ id: 'c1', front: [{ text: 'f' }], back: [{ text: 'b' }], sourceBlockId: 'b1', kind: 'auto', futureKey: 1 }],
  });

  it('a TopicRead with keys it does not know parses, and the keys are dropped', () => {
    const r = TopicRead.safeParse(wire());
    expect(r.success).toBe(true);
    expect(JSON.stringify(r.data)).not.toContain('futureKey');
    expect(r.data!.blocks[1]).toMatchObject({ type: 'table', rowHeaders: true });
  });

  it('a recall card with a span key it does not know parses', () => {
    expect(ReadSpan.safeParse({ text: 'x', futureKey: 1 }).data).toEqual({ text: 'x' });
  });

  it('the same unknown key is still refused on import', () => {
    expect(paths(doc((d) => Object.assign(d.blocks[0]!, { futureKey: 1 })))).toContain('blocks.0');
    expect(Block.safeParse({ type: 'text', id: 'b1', content: [{ text: 'One.', futureKey: 1 }] }).success).toBe(false);
  });
});
