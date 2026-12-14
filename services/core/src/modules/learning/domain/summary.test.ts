import { describe, expect, it } from 'vitest';
import type { AnswerKey, StoredAttempt } from './model';
import { summarize } from './summary';

const key: AnswerKey = {
  version: 1,
  blockIds: ['h', 't1', 'q1', 't2', 'q2', 'h2', 'p'],
  blockTypes: ['heading', 'text', 'question', 'table', 'question', 'heading', 'pearl'],
  sectionIds: ['h', 'h2'],
  endBlockIds: [],
  checkIds: ['q-a', 'q-b'],
  checkBlockIds: ['b-qa', 'b-qb'],
  warmup: ['q-w'],
  warmupPlaces: [],
  lessons: [],
  questions: [],
};
const a = (questionId: string, phase: 'note' | 'warmup', correct: boolean): StoredAttempt => ({
  id: questionId + phase, doctorId: 'd', topicSlug: 's', topicVersion: 1, questionId, phase, chosen: 'A', confidence: 'sure', source: 'tap', correct, correctOption: 'A', counted: true, answeredAt: new Date(0),
});

describe('the first win summary', () => {
  it('counts the note\'s sections (its "In this note" list, never blocks) and first answers to the quick checks only', () => {
    expect(summarize(key, [a('q-a', 'note', true), a('q-b', 'note', false), a('q-w', 'warmup', true), a('q-a', 'warmup', false)])).toEqual({
      sections: 2,
      blocksRead: 2,
      checks: 2,
      checksAnswered: 2,
      checksRight: 1,
    });
  });
  it('still sends blocksRead, the same number as sections, for builds before the section count', () => {
    const s = summarize(key, []);
    expect(s.blocksRead).toBe(s.sections);
  });
  it('a note read without answering anything still counts its sections', () => {
    expect(summarize(key, [])).toEqual({ sections: 2, blocksRead: 2, checks: 2, checksAnswered: 0, checksRight: 0 });
  });
});
