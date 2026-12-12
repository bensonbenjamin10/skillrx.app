import { describe, expect, it } from 'vitest';
import { caseLines, doneLine, inOrder, misplaced, moved, outcomeOf, resumeAt, shuffled, type Step, type StepOf } from './lessonModel';

const sort = {
  kind: 'sort',
  id: 's1',
  prompt: 'p',
  why: [],
  bins: [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
  ],
  items: [
    { id: 'x', text: 'X', bin: 'a', why: 'w' },
    { id: 'y', text: 'Y', bin: 'b', why: 'w' },
  ],
} as unknown as StepOf<'sort'>;
const order = {
  kind: 'order',
  id: 'o1',
  prompt: 'p',
  why: [],
  items: [
    { id: '1', text: 'one' },
    { id: '2', text: 'two' },
    { id: '3', text: 'three' },
  ],
} as unknown as StepOf<'order'>;
const steps = [sort, order, { kind: 'reveal', id: 'r1', prompt: 'p', why: [], answer: [] }] as unknown as Step[];

describe('lesson model', () => {
  it('names how a step went, never a score', () => {
    expect(outcomeOf(1, false, false)).toBe('first-try');
    expect(outcomeOf(1, true, false)).toBe('after-hint');
    expect(outcomeOf(2, false, false)).toBe('after-hint');
    expect(outcomeOf(3, true, true)).toBe('shown');
    expect(doneLine(steps, { s1: 'first-try', o1: 'first-try', r1: 'after-hint' })).toBe('3 steps: 2 on the first try, 1 on a later try.');
  });
  it('resumes at the first step with no outcome, and starts again when finished', () => {
    expect(resumeAt(steps, { blockId: 'b', stepId: 'o1', outcomes: { s1: 'shown' }, finishedAt: null })).toBe(1);
    // A step a republish added before the saved one is not skipped.
    expect(resumeAt(steps, { blockId: 'b', stepId: 'r1', outcomes: { o1: 'shown' }, finishedAt: null })).toBe(0);
    expect(resumeAt(steps, { blockId: 'b', stepId: 'o1', outcomes: {}, finishedAt: '2026-12-12T00:00:00Z' })).toBe(0);
    expect(resumeAt(steps, undefined)).toBe(0);
  });
  it('unfolds the case one step at a time, marking the newest line', () => {
    const l = { case: [{ text: 'open' }], steps: [{ ...sort, adds: [{ text: 'first' }] }, order, { ...order, id: 'o2', adds: [{ text: 'tee' }] }] } as never;
    expect(caseLines(l, 0).map((x) => [x.text[0]!.text, x.isNew])).toEqual([
      ['open', false],
      ['first', false],
    ]);
    expect(caseLines(l, 2).map((x) => [x.text[0]!.text, x.isNew])).toEqual([
      ['open', false],
      ['first', false],
      ['tee', true],
    ]);
  });
  it('checks a sort and an order', () => {
    expect(misplaced(sort, { x: 'a', y: 'b' })).toEqual([]);
    expect(misplaced(sort, { x: 'b' })).toEqual(['x', 'y']);
    expect(inOrder(order, ['1', '2', '3'])).toBe(true);
    expect(inOrder(order, moved(['1', '2', '3'], 0, 1))).toBe(false);
    expect(moved(['1', '2'], 0, -1)).toEqual(['1', '2']);
  });
  it('shuffles the same way every time, and never starts solved', () => {
    expect(shuffled(['1', '2', '3'], 'o1')).toEqual(shuffled(['1', '2', '3'], 'o1'));
    for (const seed of ['a', 'b', 'c', 'o1', 'step-5', 'x']) {
      const s = shuffled(['1', '2', '3'], seed);
      expect([...s].sort()).toEqual(['1', '2', '3']);
      expect(s).not.toEqual(['1', '2', '3']);
    }
    expect(shuffled(['1', '2'], 'z')).toEqual(['2', '1']);
  });
});
