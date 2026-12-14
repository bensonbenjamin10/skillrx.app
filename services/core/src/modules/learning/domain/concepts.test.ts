import { describe, expect, it } from 'vitest';
import { conceptRecord } from './concepts';

const a = (topicSlug: string, questionId: string, phase: 'warmup' | 'note', correct: boolean) => ({ topicSlug, questionId, phase, correct });

describe('her record on a concept (R1-20b)', () => {
  const qs = [
    { topic: 'a', questionId: 'q1' },
    { topic: 'b', questionId: 'q1' },
    { topic: 'b', questionId: 'q2' },
    { topic: 'c', questionId: 'q9' },
  ];
  it('counts each naming question once, by its latest counted answer: the note phase over the warm-up', () => {
    // b/q1: right in the warm-up, then wrong in the note → missed; a/q1 right; b/q2 only a warm-up miss; c/q9 never tried.
    const counted = [a('b', 'q1', 'note', false), a('b', 'q1', 'warmup', true), a('a', 'q1', 'note', true), a('b', 'q2', 'warmup', false)];
    expect(conceptRecord(qs, counted)).toEqual({ missed: 2, right: 1 });
  });
  it('answers to questions that do not name it, and a note never answered, count nothing', () => {
    expect(conceptRecord(qs, [a('a', 'q2', 'note', false), a('z', 'q1', 'note', false)])).toEqual({ missed: 0, right: 0 });
    expect(conceptRecord([], [a('a', 'q1', 'note', false)])).toEqual({ missed: 0, right: 0 });
  });
});
