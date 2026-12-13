import { describe, expect, it } from 'vitest';
import { mergeHits, preview } from './search-merge';

describe('mergeHits (keyword first)', () => {
  const keyword = [
    { key: 'weak', strong: false, whole: true, rank: 0.9 }, // every word, the last as a prefix
    { key: 'some', strong: false, whole: false, rank: 0.95 }, // only some of the words
    { key: 'strong-low', strong: true, whole: true, rank: 0.1 },
    { key: 'strong-high', strong: true, whole: true, rank: 0.5 },
    { key: 'strong-high', strong: false, whole: false, rank: 0.8 }, // a second passage of the same block
    { key: 'both-some', strong: false, whole: false, rank: 0.2 },
  ];
  const meaning = [
    { key: 'far', distance: 0.6 },
    { key: 'near', distance: 0.2 },
    { key: 'strong-low', distance: 0.3 },
    { key: 'both-some', distance: 0.4 },
  ];

  it('puts strong keyword hits first, then meaning by distance, then weak keyword hits; one hit per block', () => {
    expect(mergeHits(keyword, meaning, true)).toEqual([
      { key: 'strong-high', matchedBy: 'keyword' },
      { key: 'strong-low', matchedBy: 'both' },
      { key: 'near', matchedBy: 'meaning' },
      { key: 'both-some', matchedBy: 'both' },
      { key: 'far', matchedBy: 'meaning' },
      { key: 'weak', matchedBy: 'keyword' },
    ]);
  });
  it('a block with only some of the words counts on its own only while the meaning leg did not run', () => {
    // It ran: "some" is not near in meaning, so it is another subject that shares a word.
    expect(mergeHits(keyword, meaning, true).map((m) => m.key)).not.toContain('some');
    expect(mergeHits(keyword, [], true).map((m) => m.key)).toEqual(['strong-high', 'strong-low', 'weak']);
    // It did not (no model, or the leg failed): keywords are all there is, so some words still count.
    expect(mergeHits(keyword, [], false).map((m) => m.key)).toEqual(['strong-high', 'strong-low', 'some', 'weak', 'both-some']);
  });
  it('a block with an every-word passage and a some-words passage is an every-word block, whichever comes first', () => {
    const rows = [{ key: 'b', strong: false, whole: false, rank: 0.9 }, { key: 'b', strong: false, whole: true, rank: 0.1 }];
    expect(mergeHits(rows, [], true)).toEqual([{ key: 'b', matchedBy: 'keyword' }]);
    expect(mergeHits([...rows].reverse(), [], true)).toEqual([{ key: 'b', matchedBy: 'keyword' }]);
  });
  it('the some-words rule can be said hit by hit, for a merge of two kinds (Saved: blocks need the meaning leg, stems do not)', () => {
    const some = (key: string, rank: number) => ({ key, strong: false, whole: false, rank });
    const rows = [some('block', 0.9), some('stem', 0.5), { key: 'stem-every', strong: true, whole: true, rank: 0.1 }];
    expect(mergeHits(rows, [], (key) => key === 'block').map((m) => m.key)).toEqual(['stem-every', 'stem']);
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
