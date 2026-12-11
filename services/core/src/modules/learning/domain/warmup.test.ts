import { describe, expect, it } from 'vitest';
import type { AnswerKey, StoredAttempt } from './model';
import { warmupReturns } from './warmup';

const key: AnswerKey = {
  version: 1,
  blockIds: ['b-1', 'b-2', 'b-3', 'b-q1', 'b-4'],
  blockTypes: ['text', 'text', 'pearl', 'question', 'text'],
  endBlockIds: ['b-q1', 'b-4'],
  checkIds: ['q-1'],
  checkBlockIds: ['b-q1'],
  warmup: ['q-1', 'q-2'],
  questions: [
    { id: 'q-1', options: ['A', 'B'], correct: 'A', teaches: ['b-3', 'b-1'] },
    { id: 'q-2', options: ['A', 'B'], correct: 'A', teaches: ['b-2'] },
  ],
};
const a = (questionId: string, phase: 'warmup' | 'note', correct: boolean): StoredAttempt => ({
  id: questionId + phase, doctorId: 'd', topicSlug: 't', topicVersion: 1, questionId, phase, chosen: correct ? 'A' : 'B', confidence: 'sure', correct, correctOption: 'A', counted: true, answeredAt: new Date(0),
});

describe('L9: a missed warm-up question comes back after the block that teaches it', () => {
  it('lists each missed warm-up question with the last block it teaches and its in-note block', () => {
    expect(warmupReturns(key, [a('q-1', 'warmup', false), a('q-2', 'warmup', false)])).toEqual([
      { questionId: 'q-1', returnAfterBlockId: 'b-3', inNoteBlockId: 'b-q1' },
      { questionId: 'q-2', returnAfterBlockId: 'b-2', inNoteBlockId: null },
    ]);
  });
  it('a warm-up question known, or since answered in the note, does not come back', () => {
    expect(warmupReturns(key, [a('q-1', 'warmup', true)])).toEqual([]);
    expect(warmupReturns(key, [a('q-1', 'warmup', false), a('q-1', 'note', false)])).toEqual([]);
  });
});
