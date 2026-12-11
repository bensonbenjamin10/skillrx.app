import { describe, expect, it } from 'vitest';
import { warmupReturnIssues } from '../src/content-rules';

type Doc = Parameters<typeof warmupReturnIssues>[0];
const blocks = (...b: unknown[]) => b as Doc['blocks'];
const q = (id: string, teaches: string[]) => ({ id, teaches }) as unknown as Doc['questions'][number];

describe('warm-up questions come back after their teaching block (L9)', () => {
  const teach = { type: 'text', id: 'b-teach', content: [{ text: 'x' }] };
  const filler = { type: 'text', id: 'b-other', content: [{ text: 'y' }] };
  it('passes when the warm-up question is asked by a question block after the block it teaches', () => {
    expect(warmupReturnIssues({ warmup: ['q1'], questions: [q('q1', ['b-teach'])], blocks: blocks(teach, filler, { type: 'question', id: 'b-q', questionId: 'q1' }) })).toEqual([]);
  });
  it('passes for a case step after the teaching block', () => {
    const kase = { type: 'case', id: 'b-case', presentation: [{ text: 'p' }], steps: [{ prompt: [{ text: 'a' }], questionId: 'q1', reveal: [{ text: 'r' }] }] };
    expect(warmupReturnIssues({ warmup: ['q1'], questions: [q('q1', ['b-teach'])], blocks: blocks(teach, filler, kase) })).toEqual([]);
  });
  it('fails a warm-up question the note never asks, and one asked only before its teaching block', () => {
    expect(warmupReturnIssues({ warmup: ['q1'], questions: [q('q1', ['b-teach'])], blocks: blocks(teach, filler) })[0]).toMatch(/not asked in the note/);
    const kase = { type: 'case', id: 'b-case', presentation: [{ text: 'p' }], steps: [{ prompt: [{ text: 'a' }], questionId: 'q1', reveal: [{ text: 'r' }] }] };
    expect(warmupReturnIssues({ warmup: ['q1'], questions: [q('q1', ['b-teach'])], blocks: blocks(kase, teach) })[0]).toMatch(/only before/);
  });
});
