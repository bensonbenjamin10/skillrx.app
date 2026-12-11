import { describe, expect, it } from 'vitest';
import { warmupPlaces, warmupReturnIssues } from './warmup';

const q = (id: string, teaches: string[]) => ({ id, teaches });
const text = (id: string) => ({ type: 'text', id });
const ask = (id: string, questionId: string) => ({ type: 'question', id, questionId });
const kase = (id: string, questionId: string) => ({ type: 'case', id, steps: [{}, { questionId }] });

describe('L9: a missed warm-up question comes back after the last block that teaches it (one rule)', () => {
  it('returns after the LAST teaching block, re-asked by the first question block after it', () => {
    const d = { warmup: ['q1'], questions: [q('q1', ['b-2', 'b-1'])], blocks: [text('b-1'), ask('early', 'q1'), text('b-2'), text('x'), ask('late', 'q1')] };
    expect(warmupPlaces(d)).toEqual([{ questionId: 'q1', returnAfterBlockId: 'b-2', inNoteBlockId: 'late' }]);
    expect(warmupReturnIssues(d)).toEqual([]);
  });
  it('a case step is a re-ask too, and its case block is the in-note block', () => {
    const d = { warmup: ['q1'], questions: [q('q1', ['b-1'])], blocks: [text('b-1'), text('x'), kase('b-case', 'q1')] };
    expect(warmupPlaces(d)[0]!.inNoteBlockId).toBe('b-case');
    expect(warmupReturnIssues(d)).toEqual([]);
  });
  it('fails a warm-up question never asked in the note, and one asked only before its last teaching block', () => {
    const never = warmupReturnIssues({ warmup: ['q1'], questions: [q('q1', ['b-1'])], blocks: [text('b-1'), text('x')] });
    expect(never).toEqual([{ path: ['warmup', 0], message: expect.stringMatching(/not asked in the note/) }]);
    const before = warmupReturnIssues({ warmup: ['q1'], questions: [q('q1', ['b-1', 'b-2'])], blocks: [text('b-1'), ask('b-q', 'q1'), text('b-2')] });
    expect(before[0]!.message).toMatch(/only before "b-2"/);
  });
  it('a question that teaches no block of the note has no place (its own issue is reported elsewhere)', () => {
    expect(warmupPlaces({ warmup: ['q1', 'q9'], questions: [q('q1', ['nope'])], blocks: [text('b-1')] })).toEqual([]);
  });
});
