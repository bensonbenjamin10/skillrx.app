import { describe, expect, it } from 'vitest';
import { grade, marksFor, notAfter, onServerClock, stillApplies } from './grading';
import type { AnswerKey, StoredAttempt } from './model';

const key: AnswerKey = {
  version: 2,
  blockIds: ['b-1', 'b-2', 'b-3'],
  blockTypes: ['heading', 'text', 'text'],
  sectionIds: [],
  endBlockIds: [],
  checkIds: [],
  checkBlockIds: [],
  warmup: ['q-1'],
  warmupPlaces: [],
  lessons: [],
  questions: [
    { id: 'q-1', options: ['A', 'B', 'C'], correct: 'B', teaches: ['b-2'] },
    { id: 'q-2', options: ['A', 'B'], correct: 'A', teaches: ['b-2', 'b-3'] },
  ],
};
const at = (q: string, correct: boolean, t: number): StoredAttempt => ({
  id: `${q}-${t}`, doctorId: 'd', topicSlug: 's', topicVersion: 2, questionId: q, phase: 'note', chosen: 'A', confidence: 'sure', source: 'tap', correct, correctOption: null, counted: true, answeredAt: new Date(t),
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
  it('a device time is moved by that device\'s skew onto the server clock, never past now', () => {
    const now = new Date(Date.UTC(2026, 11, 10, 12, 0));
    const min = 60_000;
    // A tablet 20 minutes slow saw the block 5 s before it sent: 5 s before now on the server.
    expect(onServerClock(new Date(now.getTime() - 20 * min - 5000), new Date(now.getTime() - 20 * min), now).getTime()).toBe(now.getTime() - 5000);
    // A phone an hour fast: brought back by the hour, not merely clamped.
    expect(onServerClock(new Date(now.getTime() + 60 * min - 9000), new Date(now.getTime() + 60 * min), now).getTime()).toBe(now.getTime() - 9000);
    // A sentAt before at (a broken client) still never lands in the future.
    expect(onServerClock(new Date(now.getTime() + min), new Date(now.getTime() - min), now)).toEqual(now);
  });
});

describe('counted answers across versions', () => {
  it('keep applying while the question is in the note with the answer they were graded against', () => {
    const kept = { ...at('q-1', false, 1), correctOption: 'B' as const };
    const legacy = at('q-2', true, 2);
    const changed = { ...at('q-2', true, 3), correctOption: 'B' as const };
    const gone = at('q-gone', true, 4);
    expect(stillApplies(key, [kept, legacy, changed, gone])).toEqual([kept, legacy]);
  });
});
