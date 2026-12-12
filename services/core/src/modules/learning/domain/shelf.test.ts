import { describe, expect, it } from 'vitest';
import { shelfOf } from './shelf';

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
