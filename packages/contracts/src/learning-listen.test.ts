import { describe, expect, it } from 'vitest';
import { PostAttemptBody, PutListenPlaceBody, RecordedAttempt, routes, TopicLearningState } from './index';

const answer = { attemptId: '7d3c8c5e-1f3a-4f8a-9d1b-2a6f0e3b9c11', questionId: 'q-1', phase: 'note', chosen: 'B' } as const;

describe('spoken answers (R1-25 P5)', () => {
  it('a tap asks Sure or Guess; a spoken answer is unasked; anything else is refused', () => {
    const ok = (b: object) => PostAttemptBody.safeParse({ ...answer, ...b }).success;
    expect(ok({ confidence: 'sure' })).toBe(true);
    expect(ok({ confidence: 'guess', source: 'tap' })).toBe(true);
    expect(ok({ confidence: 'unasked', source: 'voice' })).toBe(true);
    expect(ok({ confidence: 'unasked' })).toBe(false);
    expect(ok({ confidence: 'unasked', source: 'tap' })).toBe(false);
    expect(ok({ confidence: 'sure', source: 'voice' })).toBe(false);
    expect(ok({ confidence: 'guess', source: 'voice' })).toBe(false);
    expect(ok({ confidence: 'unasked', source: 'typed' })).toBe(false);
  });

  it('a spoken answer is to a check in the note, never the warm-up', () => {
    expect(PostAttemptBody.safeParse({ ...answer, phase: 'warmup', confidence: 'unasked', source: 'voice' }).success).toBe(false);
    expect(PostAttemptBody.safeParse({ ...answer, phase: 'warmup', confidence: 'guess' }).success).toBe(true);
  });

  it('a recorded answer from a server before P5 reads as a tap', () => {
    const r = RecordedAttempt.parse({ questionId: 'q-1', phase: 'note', chosen: 'B', confidence: 'sure', correct: true, counted: true, answeredAt: '2026-12-14T08:00:00.000Z' });
    expect(r.source).toBe('tap');
  });
});

describe('listen places (R1-25 P5)', () => {
  const place = { sectionId: 'h-1', sentenceId: 'b-2:3', voice: 'standard', at: '2026-12-14T08:00:00.000Z', sentAt: '2026-12-14T08:00:01.000Z' };
  it('a save names a section (or the opening) and a sentence, the voice and the two times; nothing else', () => {
    expect(PutListenPlaceBody.safeParse(place).success).toBe(true);
    expect(PutListenPlaceBody.safeParse({ ...place, sectionId: '', finished: true }).success).toBe(true);
    expect(PutListenPlaceBody.safeParse({ ...place, sentenceId: '' }).success).toBe(false);
    expect(PutListenPlaceBody.safeParse({ ...place, voice: 'robot' }).success).toBe(false);
    expect(PutListenPlaceBody.safeParse({ ...place, speed: 2 }).success).toBe(false);
    expect(routes.learning.putListenPlace.path).toBe('/v1/learning/topics/:slug/listen-place');
    expect(routes.learning.putListenPlace.method).toBe('PUT');
  });

  it('the note state carries where listening stopped, and reads null from an older server', () => {
    const state = { slug: 'fuo', version: 2, position: null, attempts: [], marks: [], misses: {}, completedAt: null, furthestBlockId: null, warmupReturns: [] };
    expect(TopicLearningState.parse(state).listening).toBeNull();
    const listening = { sectionId: 'h-1', sectionTitle: 'What counts', sentenceId: 'b-2:3', voice: 'standard', at: '2026-12-14T08:00:00.000Z' };
    expect(TopicLearningState.parse({ ...state, listening }).listening).toEqual(listening);
  });
});
