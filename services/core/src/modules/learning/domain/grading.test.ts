import { describe, expect, it } from 'vitest';
import { grade, marksFor, notAfter } from './grading';
import type { AnswerKey, StoredAttempt } from './model';

const key: AnswerKey = {
  version: 2,
  blockIds: ['b-1', 'b-2', 'b-3'],
  warmup: ['q-1'],
  questions: [
    { id: 'q-1', options: ['A', 'B', 'C'], correct: 'B', teaches: ['b-2'] },
    { id: 'q-2', options: ['A', 'B'], correct: 'A', teaches: ['b-2', 'b-3'] },
  ],
};
const at = (q: string, correct: boolean, t: number): StoredAttempt => ({
  id: `${q}-${t}`, doctorId: 'd', topicSlug: 's', topicVersion: 2, questionId: q, phase: 'note', chosen: 'A', confidence: 'sure', correct, counted: true, answeredAt: new Date(t),
});

describe('grading', () => {
  it('decides right and wrong from the key, never from the app', () => {
    expect(grade(key, 'q-1', 'warmup', 'B')).toEqual({ ok: true, correct: true, correctOption: 'B' });
    expect(grade(key, 'q-1', 'note', 'A')).toEqual({ ok: true, correct: false, correctOption: 'B' });
  });
  it('refuses an unknown question, a warm-up answer to a question not in the warm-up, and an option the question lacks', () => {
    expect(grade(key, 'q-9', 'note', 'A')).toMatchObject({ ok: false, code: 'NOT_FOUND' });
    expect(grade(key, 'q-2', 'warmup', 'A')).toMatchObject({ ok: false, code: 'VALIDATION_FAILED' });
    expect(grade(key, 'q-2', 'note', 'C')).toMatchObject({ ok: false, code: 'VALIDATION_FAILED' });
  });
});

describe('margin marks', () => {
  it('ticks or dots the blocks a question teaches; the latest counted answer decides; reading order', () => {
    expect(marksFor(key, [at('q-1', false, 1)])).toEqual([{ blockId: 'b-2', mark: 'missed' }]);
    expect(marksFor(key, [at('q-2', true, 5), at('q-1', false, 1)])).toEqual([
      { blockId: 'b-2', mark: 'knew' },
      { blockId: 'b-3', mark: 'knew' },
    ]);
    expect(marksFor(key, [at('q-gone', false, 1)])).toEqual([]);
  });
  it('a device clock ahead of the server is brought back', () => {
    const now = new Date(1000);
    expect(notAfter(new Date(5000), now)).toBe(now);
    expect(notAfter(new Date(10), now).getTime()).toBe(10);
  });
});
