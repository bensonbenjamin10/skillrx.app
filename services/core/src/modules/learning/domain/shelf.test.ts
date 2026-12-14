import { describe, expect, it } from 'vitest';
import { furthestFacts, latestPlaces, shelfOf } from './shelf';

const facts = (slug: string, blockIndex: number | null, blocks = 10) => ({ slug, blocks, blockIndex, checks: [{ id: 'q1', correct: 'B' }, { id: 'q2', correct: 'A' }] });
const answer = (topicSlug: string, questionId: string, correct: boolean, correctOption: 'A' | 'B' | null = 'B') => ({ topicSlug, questionId, correct, correctOption });

describe('shelfOf: a doctor\'s state in the notes they touched', () => {
  it('a finished note keeps its finish and its checks right', () => {
    const at = new Date('2026-12-12T10:00:00Z');
    const [n] = shelfOf([facts('ie', 9)], [{ topicSlug: 'ie', completedAt: at }], [answer('ie', 'q1', true, 'B'), answer('ie', 'q2', false, 'A')]);
    expect(n).toEqual({ slug: 'ie', finishedAt: at, readFraction: 0.9, placedAt: null, checksAnswered: 2, checksRight: 1 });
    expect(shelfOf([facts('ie', 9)], [], [], [{ topicSlug: 'ie', at }])[0]!.placedAt).toEqual(at);
  });
  it('opening a note is not starting it: the first block, or no place, has no fraction', () => {
    expect(shelfOf([facts('aki', 0)], [], [])[0]!.readFraction).toBeNull();
    expect(shelfOf([facts('aki', null)], [], [])[0]!.readFraction).toBeNull();
    expect(shelfOf([facts('aki', 4)], [], [])[0]!.readFraction).toBe(0.4);
  });
  it('an answer counts only while its question is in the live note with the same answer (as the first win counts)', () => {
    const [n] = shelfOf([facts('ie', 3)], [], [answer('ie', 'q1', true, 'A'), answer('ie', 'gone', true, 'B'), answer('ie', 'q2', true, null), answer('other', 'q1', true, 'B')]);
    expect(n).toMatchObject({ checksAnswered: 1, checksRight: 1 });
  });
  it('a note with no facts (no longer live) is left out', () => {
    expect(shelfOf([], [{ topicSlug: 'old', completedAt: new Date() }], [answer('old', 'q1', true)])).toEqual([]);
  });
});

describe('latestPlaces: the shelf reads listen places too (R1-25 P7, PR 195 review L5, PR 199 review M1)', () => {
  const t = (h: number) => new Date(Date.UTC(2026, 11, 14, h));
  const listen = (topicSlug: string, sectionId: string, at: Date) => ({ topicSlug, place: { sectionId, at } });
  /** The shelf of one note from its places, with content's facts made from a block list (an unknown block: no index). */
  const shelfFrom = (read: Parameters<typeof latestPlaces>[0], listened: Parameters<typeof latestPlaces>[1], blocks: string[]) => {
    const places = latestPlaces(read, listened);
    const facts = places.flatMap((p) => p.blockIds.map((id) => ({ slug: p.topicSlug, blocks: blocks.length, blockIndex: blocks.includes(id) ? blocks.indexOf(id) : null, checks: [] })));
    return shelfOf(furthestFacts(facts), [], [], places);
  };
  const blocks = Array.from({ length: 10 }, (_, i) => `b-${i}`);

  it('a note only listened to stands at its listen section and sorts by when she listened (the epoch reading place loses)', () => {
    expect(latestPlaces([{ topicSlug: 'a', blockId: 'h-first', at: new Date(0) }], [listen('a', 'h-third', t(9))])).toEqual([{ topicSlug: 'a', blockIds: ['h-first', 'h-third'], at: t(9) }]);
    expect(shelfFrom([{ topicSlug: 'a', blockId: 'b-1', at: new Date(0) }], [listen('a', 'b-6', t(9))], blocks)).toMatchObject([{ readFraction: 0.6, placedAt: t(9) }]);
  });

  it('dated by the later of the two; the opening ("") adds no place', () => {
    const read = [
      { topicSlug: 'a', blockId: 'b-12', at: t(10) },
      { topicSlug: 'b', blockId: 'b-2', at: t(8) },
    ];
    const out = latestPlaces(read, [listen('a', 'h-2', t(9)), listen('b', '', t(11)), listen('c', 'h-5', t(7))]);
    expect(out).toEqual([
      { topicSlug: 'a', blockIds: ['b-12', 'h-2'], at: t(10) },
      { topicSlug: 'b', blockIds: ['b-2'], at: t(11) },
      { topicSlug: 'c', blockIds: ['h-5'], at: t(7) },
    ]);
  });

  it('read to 70%, then listened from the top: still 70%, dated by the listen (review M1)', () => {
    expect(shelfFrom([{ topicSlug: 'x', blockId: 'b-7', at: t(8) }], [listen('x', '', t(20))], blocks)).toEqual([
      { slug: 'x', finishedAt: null, readFraction: 0.7, placedAt: t(20), checksAnswered: 0, checksRight: 0 },
    ]);
  });

  it('read to 70%, then replayed an earlier section: still 70%; listened further on: the listen place counts', () => {
    expect(shelfFrom([{ topicSlug: 'x', blockId: 'b-7', at: t(8) }], [listen('x', 'b-3', t(20))], blocks)).toMatchObject([{ readFraction: 0.7, placedAt: t(20) }]);
    expect(shelfFrom([{ topicSlug: 'x', blockId: 'b-7', at: t(8) }], [listen('x', 'b-9', t(20))], blocks)).toMatchObject([{ readFraction: 0.9, placedAt: t(20) }]);
  });

  it('a listen place on a heading a republish removed: the reading place still measures the note', () => {
    expect(shelfFrom([{ topicSlug: 'x', blockId: 'b-7', at: t(8) }], [listen('x', 'h-gone', t(20))], blocks)).toMatchObject([{ readFraction: 0.7, placedAt: t(20) }]);
  });

  it('furthestFacts keeps one fact a note, the furthest index the live version has', () => {
    const f = (slug: string, blockIndex: number | null) => ({ slug, blocks: 10, blockIndex, checks: [] });
    expect(furthestFacts([f('a', 3), f('a', null), f('b', null), f('b', 5), f('a', 7), f('c', null)])).toEqual([f('a', 7), f('b', 5), f('c', null)]);
  });
});
