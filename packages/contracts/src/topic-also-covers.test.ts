import { describe, expect, it } from 'vitest';
import { TopicDocument, type TopicDocumentInput } from './index';

/** A minimal valid document (fictional, not medical content) on chapter 1, covering these other chapters. */
const doc = (alsoCovers?: number[]): unknown => {
  const d: TopicDocumentInput = {
    schemaVersion: 2,
    topic: { slug: 't', title: 'Prevention', book: 'b', chapter: 1, order: 0, highYield: false, segments: [{ segment: 'pg', minutes: 5 }], ...(alsoCovers ? { alsoCovers } : {}) },
    source: { pages: { from: 1, to: 2 } },
    drafting: { model: 'editor', draftedAt: '2026-12-10T00:00:00Z' },
    blocks: [{ type: 'text', id: 'b1', content: 'One.' }],
  };
  return d;
};
const issues = (d: unknown) => {
  const r = TopicDocument.safeParse(d);
  return r.success ? [] : r.error.issues.map((i) => `${i.path.join('.')}: ${i.message}`);
};

describe('the other chapters a note covers (alsoCovers)', () => {
  it('are optional: a document without them is as it was, with no key added', () => {
    expect('alsoCovers' in TopicDocument.parse(doc()).topic).toBe(false);
    expect(TopicDocument.parse(doc([2, 3, 6])).topic.alsoCovers).toEqual([2, 3, 6]);
  });

  it('are chapter numbers, one at least (none is said by leaving the key out), twelve at most', () => {
    expect(issues(doc([]))).toHaveLength(1);
    expect(issues(doc([0]))).toHaveLength(1);
    expect(issues(doc([2.5]))).toHaveLength(1);
    expect(issues(doc(Array.from({ length: 13 }, (_, i) => i + 2)))).toHaveLength(1);
  });

  it('never the note’s own chapter, and none twice', () => {
    expect(issues(doc([1, 2, 2]))).toEqual(["topic.alsoCovers.0: chapter 1 is this note's own chapter", 'topic.alsoCovers.2: chapter 2 is listed more than once']);
  });
});
