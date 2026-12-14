import { describe, expect, it } from 'vitest';
import { TopicDocument, TopicRead, type TopicDocumentInput } from './index';

/** A minimal valid document (fictional, not medical content) with these aliases. */
const doc = (aliases?: string[], title = 'Acute kidney injury'): unknown => {
  const d: TopicDocumentInput = {
    schemaVersion: 2,
    topic: { slug: 't', title, book: 'b', chapter: 1, order: 0, highYield: false, segments: [{ segment: 'pg', minutes: 5 }], ...(aliases ? { aliases } : {}) },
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

describe('a note’s other names (aliases)', () => {
  it('are optional: a document without them is as it was, with no key added', () => {
    const parsed = TopicDocument.parse(doc());
    expect('aliases' in parsed.topic).toBe(false);
  });

  it('are kept as written', () => {
    expect(TopicDocument.parse(doc(['AKI', 'Acute renal failure'])).topic.aliases).toEqual(['AKI', 'Acute renal failure']);
    // None is said by leaving the key out: an empty list would be the same note under another hash.
    expect(issues(doc([]))).toHaveLength(1);
  });

  it('twelve at most, sixty characters each', () => {
    expect(issues(doc(Array.from({ length: 13 }, (_, i) => `name ${i}`)))).toHaveLength(1);
    expect(issues(doc(['x'.repeat(61)]))).toHaveLength(1);
    expect(issues(doc(['']))).toHaveLength(1);
  });

  it('are refused when Find would read two the same, or one as the title', () => {
    expect(issues(doc(['AKI', 'a.k.i']))).toEqual([]);
    expect(issues(doc(['AKI', 'aki']))).toEqual(['topic.aliases.1: "aki" and "AKI" read the same to Find; keep one']);
    expect(issues(doc(['Guillain-Barré', 'guillain barre']))).toEqual(['topic.aliases.1: "guillain barre" and "Guillain-Barré" read the same to Find; keep one']);
    expect(issues(doc(['ACUTE KIDNEY INJURY']))).toEqual(['topic.aliases.0: this is the title again; Find reads the title already']);
  });

  it('are refused with stray spaces or nothing to find', () => {
    expect(issues(doc([' AKI']))).toEqual(['topic.aliases.0: stray spaces in the alias']);
    expect(issues(doc(['acute  renal']))).toEqual(['topic.aliases.0: stray spaces in the alias']);
    expect(issues(doc(['—']))).toEqual(['topic.aliases.0: an alias needs a letter or a digit']);
    expect(issues(doc(['😀']))).toEqual(['topic.aliases.0: an alias needs a letter or a digit']);
  });

  it('do not reach the reader: an older build and a newer one read the same note', () => {
    const read = TopicRead.shape.topic.parse({ slug: 't', title: 'T', highYield: false, segments: [], aliases: ['AKI'] });
    expect('aliases' in read).toBe(false);
  });
});
