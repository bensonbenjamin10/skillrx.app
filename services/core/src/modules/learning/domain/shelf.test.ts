import { minutesOf, shareAhead } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { furthestFacts, latestPlaces, shelfOf } from './shelf';

/** What a note with no sections and nothing narrowed to a segment says. */
const plain = { segments: ['resident'], sections: [], narrowed: [] };
const facts = (slug: string, blockIndex: number | null, blocks = 11) => ({ ...plain, slug, blocks, blockIndex, checks: [{ id: 'q1', correct: 'B' }, { id: 'q2', correct: 'A' }] });
const answer = (topicSlug: string, questionId: string, correct: boolean, correctOption: 'A' | 'B' | null = 'B') => ({ topicSlug, questionId, correct, correctOption });

describe('shelfOf: a doctor\'s state in the notes they touched', () => {
  it('a finished note keeps its finish and its checks right', () => {
    const at = new Date('2026-12-12T10:00:00Z');
    const [n] = shelfOf([facts('ie', 9)], [{ topicSlug: 'ie', completedAt: at }], [answer('ie', 'q1', true, 'B'), answer('ie', 'q2', false, 'A')]);
    expect(n).toEqual({ slug: 'ie', finishedAt: at, readFraction: expect.closeTo(0.9), place: { ahead: expect.any(Number), blocks: 11, sections: [], stoppedAt: null }, placedAt: null, checksAnswered: 2, checksRight: 1 });
    expect(shelfOf([facts('ie', 9)], [], [], [{ topicSlug: 'ie', at }])[0]!.placedAt).toEqual(at);
  });
  it('opening a note is not starting it: the first block, or no place, has no fraction', () => {
    expect(shelfOf([facts('aki', 0)], [], [])[0]!.readFraction).toBeNull();
    expect(shelfOf([facts('aki', null)], [], [])[0]!.readFraction).toBeNull();
    expect(shelfOf([facts('aki', 4)], [], [])[0]!.readFraction).toBeCloseTo(0.4);
  });
  it('an answer counts only while its question is in the live note with the same answer (as the first win counts)', () => {
    const [n] = shelfOf([facts('ie', 3)], [], [answer('ie', 'q1', true, 'A'), answer('ie', 'gone', true, 'B'), answer('ie', 'q2', true, null), answer('other', 'q1', true, 'B')]);
    expect(n).toMatchObject({ checksAnswered: 1, checksRight: 1 });
  });
  it('a note with no facts (no longer live) is left out', () => {
    expect(shelfOf([], [{ topicSlug: 'old', completedAt: new Date() }], [answer('old', 'q1', true)])).toEqual([]);
  });
});

describe('how far in, by the reader’s own rule (ADR-0035 §6)', () => {
  // Three sections of 2, 6 and 4 minutes; block 3 is for students and block 6 for faculty only.
  const note = (blockIndex: number) => ({ slug: 'ie', blocks: 12, blockIndex, checks: [], segments: ['resident', 'mbbs'], sections: [{ index: 1, title: '1 · What it is', minutes: 2 }, { index: 4, title: '2 · How it forms', minutes: 6 }, { index: 9, title: '3 · The picture', minutes: 4 }], narrowed: [{ index: 3, segments: ['mbbs'] }, { index: 6, segments: ['faculty'] }] });
  const at = (i: number, segment: string | null) => shelfOf([note(i)], [], [], [], segment)[0]!;
  it('weighs the sections by their minutes and names the one the doctor stopped in', () => {
    // The start of the third section: 2 and 6 of the 12 minutes are behind.
    expect(at(9, null).readFraction).toBeCloseTo(8 / 12);
    expect(at(9, null).place).toMatchObject({ stoppedAt: 'The picture', sections: [{ title: 'What it is', read: 1 }, { read: 1 }, { read: 0 }] });
  });
  it('hands on the share ahead itself, so the Library rounds to the minute the reader shows', () => {
    // 0.35 of 10 minutes is 3.5: worked out as 1 - (1 - 0.35) it is a hair under, and rounds to 3, not 4.
    const sections = [{ index: 0, title: 'A', minutes: 13 }, { index: 5, title: 'B', minutes: 7 }];
    const [n] = shelfOf([{ ...plain, slug: 'x', blocks: 9, blockIndex: 5, checks: [], sections }], [], []);
    const share = shareAhead([{ minutes: 13, start: 0 }, { minutes: 7, start: 5 }], 5, 9);
    expect(n!.place!.ahead).toBe(share);
    expect(minutesOf(10, share)).toBe(4);
  });
  it('measures over the blocks the doctor’s depth shows', () => {
    // A resident sees neither block 3 nor 6: the second section is four blocks, and block 7 is its third.
    expect(at(7, 'resident').place).toMatchObject({ blocks: 10, sections: [{ start: 1 }, { start: 3 }, { start: 7 }] });
    expect(at(7, 'resident').readFraction).toBeCloseTo((2 + 6 * (2 / 3)) / 12);
    // A segment the note does not serve sees every block, as in the reader.
    expect(at(7, 'practitioner').place!.blocks).toBe(12);
  });
});

describe('latestPlaces: the shelf reads listen places too (R1-25 P7, PR 195 review L5, PR 199 review M1)', () => {
  const t = (h: number) => new Date(Date.UTC(2026, 11, 14, h));
  const listen = (topicSlug: string, sectionId: string, at: Date) => ({ topicSlug, place: { sectionId, at } });
  /** The shelf of one note from its places, with content's facts made from a block list (an unknown block: no index). */
  const shelfFrom = (read: Parameters<typeof latestPlaces>[0], listened: Parameters<typeof latestPlaces>[1], blocks: string[]) => {
    const places = latestPlaces(read, listened);
    const facts = places.flatMap((p) => p.blockIds.map((id) => ({ ...plain, slug: p.topicSlug, blocks: blocks.length, blockIndex: blocks.includes(id) ? blocks.indexOf(id) : null, checks: [] })));
    return shelfOf(furthestFacts(facts), [], [], places);
  };
  const blocks = Array.from({ length: 11 }, (_, i) => `b-${i}`);

  it('a note only listened to stands at its listen section and sorts by when she listened (the epoch reading place loses)', () => {
    expect(latestPlaces([{ topicSlug: 'a', blockId: 'h-first', at: new Date(0) }], [listen('a', 'h-third', t(9))])).toEqual([{ topicSlug: 'a', blockIds: ['h-first', 'h-third'], at: t(9) }]);
    expect(shelfFrom([{ topicSlug: 'a', blockId: 'b-1', at: new Date(0) }], [listen('a', 'b-6', t(9))], blocks)).toMatchObject([{ readFraction: expect.closeTo(0.6), placedAt: t(9) }]);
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
      { slug: 'x', finishedAt: null, readFraction: expect.closeTo(0.7), place: { ahead: expect.any(Number), blocks: 11, sections: [], stoppedAt: null }, placedAt: t(20), checksAnswered: 0, checksRight: 0 },
    ]);
  });

  it('read to 70%, then replayed an earlier section: still 70%; listened further on: the listen place counts', () => {
    expect(shelfFrom([{ topicSlug: 'x', blockId: 'b-7', at: t(8) }], [listen('x', 'b-3', t(20))], blocks)).toMatchObject([{ readFraction: expect.closeTo(0.7), placedAt: t(20) }]);
    expect(shelfFrom([{ topicSlug: 'x', blockId: 'b-7', at: t(8) }], [listen('x', 'b-9', t(20))], blocks)).toMatchObject([{ readFraction: expect.closeTo(0.9), placedAt: t(20) }]);
  });

  it('a listen place on a heading a republish removed: the reading place still measures the note', () => {
    expect(shelfFrom([{ topicSlug: 'x', blockId: 'b-7', at: t(8) }], [listen('x', 'h-gone', t(20))], blocks)).toMatchObject([{ readFraction: expect.closeTo(0.7), placedAt: t(20) }]);
  });

  it('furthestFacts keeps one fact a note, the furthest index the live version has', () => {
    const f = (slug: string, blockIndex: number | null) => ({ ...plain, slug, blocks: 10, blockIndex, checks: [] });
    expect(furthestFacts([f('a', 3), f('a', null), f('b', null), f('b', 5), f('a', 7), f('c', null)])).toEqual([f('a', 7), f('b', 5), f('c', null)]);
  });
});
