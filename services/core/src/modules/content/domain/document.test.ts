import type { TopicDocument } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { blockIdChanges, canonicalJson, keptIdIssues, removedIdIssues } from './document';

describe('canonicalJson', () => {
  it('does not depend on key order and leaves undefined out', () => {
    expect(canonicalJson({ b: 1, a: { d: [1, { y: 2, x: 1 }], c: undefined } })).toBe('{"a":{"d":[1,{"x":1,"y":2}]},"b":1}');
    expect(canonicalJson({ a: 1, b: 2 })).toBe(canonicalJson({ b: 2, a: 1 }));
  });
});

describe('blockIdChanges', () => {
  const d = (...ids: string[]) => ({ blocks: ids.map((id) => ({ id })) }) as unknown as TopicDocument;
  it('lists kept, added and removed ids against the live version', () => {
    expect(blockIdChanges(d('a', 'b', 'x'), d('a', 'b', 'c'))).toEqual({ kept: ['a', 'b'], added: ['x'], removed: ['c'] });
    expect(blockIdChanges(d('a'), null)).toEqual({ kept: [], added: ['a'], removed: [] });
  });
});

describe('block and question id stability', () => {
  const base = {
    blocks: [{ id: 'a', type: 'text' }, { id: 'b', type: 'pearl' }],
    questions: [{ id: 'q', correct: 'A', options: [{ key: 'A' }, { key: 'B' }] }],
  } as unknown as TopicDocument;
  const next = (edit: (d: Json) => void) => {
    const d = structuredClone(base) as unknown as Json;
    edit(d);
    return d as unknown as TopicDocument;
  };
  type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- test edits

  it('a kept block keeps its type; a kept question keeps its answer and option keys', () => {
    expect(keptIdIssues(base, base)).toEqual([]);
    expect(keptIdIssues(base, null)).toEqual([]);
    expect(keptIdIssues(next((d) => (d.blocks[1].type = 'table')), base).map((i) => i.path)).toEqual(['blocks.1.type']);
    expect(keptIdIssues(next((d) => (d.questions[0].correct = 'B')), base).map((i) => i.path)).toEqual(['questions.0.correct']);
    expect(keptIdIssues(next((d) => d.questions[0].options.push({ key: 'C' })), base).map((i) => i.path)).toEqual(['questions.0.options']);
  });

  it('removed block ids must be listed back exactly', () => {
    expect(removedIdIssues([], undefined)).toEqual([]);
    expect(removedIdIssues(['b', 'a'], ['a', 'b'])).toEqual([]);
    expect(removedIdIssues(['a'], undefined)[0]!.message).toMatch(/removes "a"/);
    expect(removedIdIssues(['a'], ['a', 'x'])[0]!.message).toMatch(/"x" is not removed/);
    expect(removedIdIssues([], ['x'])).toHaveLength(1);
  });
});
