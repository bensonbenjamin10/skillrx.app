import { describe, expect, it } from 'vitest';
import type { StoredAttempt } from './model';
import { warmupReturns } from './warmup';

// Places come from the answer key, computed by the one L9 rule in @skillrx/contracts (warmup.test.ts there).
const key = {
  warmupPlaces: [
    { questionId: 'q-1', returnAfterBlockId: 'b-3', inNoteBlockId: 'b-q1' },
    { questionId: 'q-2', returnAfterBlockId: 'b-2', inNoteBlockId: 'b-case' },
  ],
};
const a = (questionId: string, phase: 'warmup' | 'note', correct: boolean): StoredAttempt => ({
  id: questionId + phase, doctorId: 'd', topicSlug: 't', topicVersion: 1, questionId, phase, chosen: correct ? 'A' : 'B', confidence: 'sure', source: 'tap', correct, correctOption: 'A', counted: true, answeredAt: new Date(0),
});

describe('L9: a missed warm-up question comes back after the block that teaches it', () => {
  it('lists each missed warm-up question with its place, a case block included', () => {
    expect(warmupReturns(key, [a('q-1', 'warmup', false), a('q-2', 'warmup', false)])).toEqual(key.warmupPlaces);
  });
  it('a warm-up question known, or since answered in the note, does not come back', () => {
    expect(warmupReturns(key, [a('q-1', 'warmup', true)])).toEqual([]);
    expect(warmupReturns(key, [a('q-1', 'warmup', false), a('q-1', 'note', false)])).toEqual([]);
  });
});
