import type { AdminDraft, AdminTopicSummary } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { type Candidate, capList, planBatch, unmatched, waiting } from './publish-many.tools';

const topic = (slug: string, over: Partial<AdminTopicSummary> = {}): AdminTopicSummary => ({
  slug,
  title: `Title of ${slug}`,
  book: 'harrisons-21e',
  chapter: 1,
  order: 0,
  learnerState: 'unpublished',
  live: null,
  draft: { version: 1, contentHash: 'a'.repeat(64), updatedAt: '2026-12-16T00:00:00.000Z' },
  withdrawnAt: null,
  ...over,
});

const candidate = (slug: string, o: { removed?: string[]; declared?: string[]; taken?: boolean; givenUp?: boolean; media?: string[] } = {}): Candidate => ({
  topic: topic(slug),
  draft: {
    topic: topic(slug),
    draft: { version: 1, contentHash: 'a'.repeat(64), updatedAt: '2026-12-16T00:00:00.000Z', document: { blocks: [] } },
    changes: { kept: [], added: [], removed: o.removed ?? [] },
    concepts: {
      declared: o.declared ?? [],
      notYetDefined: [],
      taken: o.taken ? [{ slug: 'shared', topic: 'other', title: 'Other note' }] : [],
      noLongerDeclared: o.givenUp ? [{ slug: 'gone', linkedBy: 2 }] : [],
    },
  } as unknown as AdminDraft,
  mediaMissing: o.media ?? [],
});

describe('a bulk sign-off batch', () => {
  it('takes drafts in order up to the limit', () => {
    const b = planBatch(['a', 'b', 'c'].map((s) => candidate(s)), 2);
    expect(b.picked.map((c) => c.topic.slug)).toEqual(['a', 'b']);
    expect(b.leftOut).toEqual([]);
  });

  it('leaves out, with a reason, every draft that needs its own decision or would be refused', () => {
    const b = planBatch(
      [
        candidate('drops', { removed: ['b-1'] }),
        candidate('gives-up', { givenUp: true }),
        candidate('media', { media: ['picture x is not live yet'] }),
        candidate('taken', { taken: true }),
        candidate('first', { declared: ['sepsis'] }),
        candidate('second', { declared: ['sepsis'] }),
        candidate('fine'),
      ],
      50,
    );
    expect(b.picked.map((c) => c.topic.slug)).toEqual(['first', 'fine']);
    expect(b.leftOut.map((l) => [l.slug, l.why])).toEqual([
      ['drops', 'drops 1 block(s) the live version had: sign it off alone with publish_topic'],
      ['gives-up', 'gives up concepts live notes link (gone): sign it off alone with publish_topic'],
      ['media', 'media not live yet: picture x is not live yet'],
      ['taken', 'a live note already teaches "shared" (Other note)'],
      ['second', 'declares "sepsis", which Title of first in this batch also declares'],
    ]);
  });
});

describe('the drafts waiting', () => {
  it('keeps only topics with a draft, narrowed by book or slugs, in book order', () => {
    const all = [
      topic('late', { chapter: 9 }),
      topic('early', { chapter: 2 }),
      topic('no-draft', { draft: null, learnerState: 'live' }),
      topic('other-book', { book: 'another-book' }),
    ];
    expect(waiting(all).map((t) => t.slug)).toEqual(['other-book', 'early', 'late']);
    expect(waiting(all, 'harrisons-21e').map((t) => t.slug)).toEqual(['early', 'late']);
    expect(waiting(all, undefined, ['late', 'no-draft']).map((t) => t.slug)).toEqual(['late']);
    expect(waiting(all, undefined, undefined, ['early', 'other-book']).map((t) => t.slug)).toEqual(['late']);
    expect(unmatched(all, ['late', 'no-draft', 'nowhere'])).toEqual(['no-draft', 'nowhere']);
  });

  it('caps a long list with a count of the rest', () => {
    expect(capList(['a', 'b', 'c'], 2)).toEqual(['a', 'b', '…and 1 more.']);
    expect(capList(['a'], 2)).toEqual(['a']);
  });

  it('a draft giving up a concept nothing links is not held back for it', () => {
    const c = candidate('quiet');
    c.draft.concepts!.noLongerDeclared = [{ slug: 'unlinked', linkedBy: 0 }];
    expect(planBatch([c], 5).picked).toHaveLength(1);
  });
});
