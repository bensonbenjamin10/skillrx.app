import { describe, expect, it } from 'vitest';
import { conceptRecord } from './concepts';

const a = (topicSlug: string, questionId: string, phase: 'warmup' | 'note', correct: boolean, correctOption: 'A' | 'B' | null = null) => ({ topicSlug, questionId, phase, correct, correctOption });

describe('her record on a concept (R1-20b)', () => {
  const qs = [
    { topic: 'a', questionId: 'q1', correct: 'A' },
    { topic: 'b', questionId: 'q1', correct: 'A' },
    { topic: 'b', questionId: 'q2', correct: null },
    { topic: 'c', questionId: 'q9', correct: 'B' },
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
  it('an answer graded against another right option than the live one no longer counts; the warm-up\'s then does', () => {
    // a/q1's live key is A: a note answer graded when the key was B is dropped, so its warm-up answer stands.
    expect(conceptRecord(qs, [a('a', 'q1', 'note', true, 'B'), a('a', 'q1', 'warmup', false, 'A')])).toEqual({ missed: 1, right: 0 });
    // An answer kept before the key was stored, or a row without the key, counts.
    expect(conceptRecord(qs, [a('a', 'q1', 'note', true, null), a('b', 'q2', 'note', false, 'B')])).toEqual({ missed: 1, right: 1 });
  });
});
