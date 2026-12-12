import { describe, expect, it } from 'vitest';
import { mergeHits, preview } from './search-merge';

describe('mergeHits (keyword first)', () => {
  it('puts strong keyword hits first, then meaning by distance, then weak keyword hits; one hit per block', () => {
    const merged = mergeHits(
      [
        { key: 'weak', strong: false, rank: 0.9 },
        { key: 'strong-low', strong: true, rank: 0.1 },
        { key: 'strong-high', strong: true, rank: 0.5 },
        { key: 'strong-high', strong: false, rank: 0.8 }, // a second passage of the same block
        { key: 'both-weak', strong: false, rank: 0.2 },
      ],
      [
        { key: 'far', distance: 0.6 },
        { key: 'near', distance: 0.2 },
        { key: 'strong-low', distance: 0.3 },
        { key: 'both-weak', distance: 0.4 },
      ],
    );
    expect(merged).toEqual([
      { key: 'strong-high', matchedBy: 'keyword' },
      { key: 'strong-low', matchedBy: 'both' },
      { key: 'near', matchedBy: 'meaning' },
      { key: 'both-weak', matchedBy: 'both' },
      { key: 'far', matchedBy: 'meaning' },
      { key: 'weak', matchedBy: 'keyword' },
    ]);
  });
  it('is empty when neither leg found anything', () => {
    expect(mergeHits([], [])).toEqual([]);
  });
});

describe('preview', () => {
  it('takes n hits with at most perTopic from one topic', () => {
    const hits = ['a', 'a', 'a', 'b', 'c'].map((topic, i) => ({ topic, i }));
    expect(preview(hits, 3, 2).map((h) => h.i)).toEqual([0, 1, 3]);
  });
});
