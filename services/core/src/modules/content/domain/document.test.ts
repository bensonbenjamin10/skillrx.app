import type { TopicDocument } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { blockIdChanges, canonicalJson } from './document';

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
