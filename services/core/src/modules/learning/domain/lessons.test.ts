import { describe, expect, it } from 'vitest';
import { lessonRunProblem } from './lessons';

const key = { lessons: [{ blockId: 'al', stepIds: ['s1', 's2'] }] };

describe('lessonRunProblem', () => {
  it('accepts a run part way and a finished run', () => {
    expect(lessonRunProblem(key, 'al', { stepId: 's2', outcomes: { s1: 'first-try' }, finished: false })).toBeNull();
    expect(lessonRunProblem(key, 'al', { stepId: 's2', outcomes: { s1: 'first-try', s2: 'shown' }, finished: true })).toBeNull();
  });
  it("refuses a block, step or outcome that is not the lesson's, and a finish with steps left", () => {
    expect(lessonRunProblem(key, 'zz', { stepId: 's1', outcomes: {}, finished: false })?.path).toBe('blockId');
    expect(lessonRunProblem(key, 'al', { stepId: 's9', outcomes: {}, finished: false })?.path).toBe('stepId');
    expect(lessonRunProblem(key, 'al', { stepId: 's1', outcomes: { s9: 'shown' }, finished: false })?.path).toBe('outcomes.s9');
    expect(lessonRunProblem(key, 'al', { stepId: 's2', outcomes: { s1: 'shown' }, finished: true })?.path).toBe('outcomes');
  });
});
