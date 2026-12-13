import { describe, expect, it } from 'vitest';
import type { Env } from '../../../config/env';
import type { EmbeddingService } from '../../ai';
import type { SearchIndex } from '../repository/search-index';
import { SearchIndexer } from './search-indexer.service';

/** An index with two notes waiting for each step; the first one's step throws. */
const make = (configured = true) => {
  const did: string[] = [];
  const two = async () => [{ slug: 'a-bad', versionId: 'v1' }, { slug: 'b-good', versionId: 'v2' }];
  const step = (name: string, done: unknown) => async (slug: string) => {
    if (slug === 'a-bad') throw Object.assign(new Error('boom'), { code: '57014' });
    did.push(`${name}:${slug}`);
    return done;
  };
  const index = {
    withTickLock: async (fn: () => Promise<void>) => (await fn(), true),
    unindexed: two,
    backfill: step('backfill', true),
    sectionless: two,
    fillSections: step('fill', 7),
    segmentless: two,
    fillTopicSegments: step('depth', 4),
    unembedded: async () => (did.push('unembedded'), []),
  } as unknown as SearchIndex;
  const embeddings = { configured } as unknown as EmbeddingService;
  return { did, indexer: new SearchIndexer(index, embeddings, { GEMINI_EMBED_MODEL: 'm' } as Env) };
};

describe('the indexer’s tick', () => {
  it('a note whose backfill, section fill or depth fill throws is passed over: the other notes and the embedding go on', async () => {
    const { did, indexer } = make();
    expect(await indexer.tick(new Date())).toEqual({ backfilled: 1, filled: 7, depths: 4, embedded: 0, failed: 0, skipped: null });
    expect(did).toEqual(['backfill:b-good', 'fill:b-good', 'depth:b-good', 'unembedded']);
  });
  it('with no AI key the fills still run: sections and depths need no model, only the embedding waits', async () => {
    const { did, indexer } = make(false);
    expect(await indexer.tick(new Date())).toEqual({ backfilled: 1, filled: 7, depths: 4, embedded: 0, failed: 0, skipped: 'no-key' });
    expect(did).toEqual(['backfill:b-good', 'fill:b-good', 'depth:b-good']);
  });
});
