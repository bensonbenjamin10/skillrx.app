import { describe, expect, it } from 'vitest';
import { type KeywordRow, type MeaningRow, SearchLegFailed, type SearchReads } from '../repository/search-reads';
import { SearchReadService } from './search-read.service';

const hit = (key: string, topicSlug: string) => ({ key, topicSlug, topicTitle: 'T', chapterNumber: 1, chapterTitle: 'C', kind: 'block' as const, anchorId: key, part: null, blockType: 'text', section: null, text: 'x', pageFrom: null, bookShortLabel: 'B' });
const kw = (key: string, topicSlug = 'a'): KeywordRow => ({ ...hit(key, topicSlug), strong: true, whole: true, rank: 1 });
const mn = (key: string, topicSlug = 'a'): MeaningRow => ({ ...hit(key, topicSlug), distance: 0.3 });
const reads = (keyword: () => Promise<KeywordRow[]>, meaning: () => Promise<MeaningRow[]>): SearchReads => ({ bookTitle: async () => null, quick: async () => [], keyword, meaning });
const down = async () => {
  throw new SearchLegFailed('down');
};
const scope = { specialtyId: 's', segment: null };
const vector = { vector: [1], model: 'm' };

describe('passages for Rx (R1-21)', () => {
  it('merges the legs keyword first, one hit per block, without the note Rx already holds', async () => {
    const s = new SearchReadService(reads(async () => [kw('k1'), kw('k2', 'open')], async () => [mn('k1'), mn('m1')]));
    const out = await s.passages(scope, 'ferritin', vector, 5, 'open');
    expect([out.hits.map((h) => h.key), out.failed]).toEqual([['k1', 'm1'], false]);
  });
  it('one failed leg only narrows; no leg answering is "failed", never "nothing found"', async () => {
    expect(await new SearchReadService(reads(down, async () => [mn('m1')])).passages(scope, 'ferritin', vector, 5, null)).toMatchObject({ failed: false, hits: [{ key: 'm1' }] });
    expect(await new SearchReadService(reads(async () => [], down)).passages(scope, 'ferritin', vector, 5, null)).toEqual({ hits: [], failed: false });
    expect(await new SearchReadService(reads(down, down)).passages(scope, 'ferritin', vector, 5, null)).toEqual({ hits: [], failed: true });
    expect(await new SearchReadService(reads(down, down)).passages(scope, 'ferritin', null, 5, null)).toEqual({ hits: [], failed: true });
  });
  it('no words and no vector (the opening questions) asks nothing and fails nothing', async () => {
    expect(await new SearchReadService(reads(down, down)).passages(scope, '', null, 5, null)).toEqual({ hits: [], failed: false });
  });
});
