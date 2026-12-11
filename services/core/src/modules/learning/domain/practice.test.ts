import { describe, expect, it } from 'vitest';
import { answerBlock, PRACTICE_LIMIT, practiceAllowed, practiceWindowStart } from './practice';

describe('practice answers', () => {
  it('are bounded per doctor in a rolling window', () => {
    expect(practiceAllowed(PRACTICE_LIMIT.answers - 1)).toBe(true);
    expect(practiceAllowed(PRACTICE_LIMIT.answers)).toBe(false);
    expect(practiceWindowStart(new Date('2026-12-11T10:00:00Z')).toISOString()).toBe('2026-12-11T09:50:00.000Z');
  });
  it('sit at a block for the meter: warm-up at the first, a quick check where it is shown, else what it teaches', () => {
    const key = { blockIds: ['h', 'c1', 'q1', 'c2'], checkIds: ['q-a'], checkBlockIds: ['q1'], questions: [{ id: 'q-a', teaches: ['c1'] }, { id: 'case-1', teaches: ['c2'] }] };
    expect(answerBlock(key as never, 'warmup', 'q-a')).toBe('h');
    expect(answerBlock(key as never, 'note', 'q-a')).toBe('q1');
    expect(answerBlock(key as never, 'note', 'case-1')).toBe('c2');
  });
});
