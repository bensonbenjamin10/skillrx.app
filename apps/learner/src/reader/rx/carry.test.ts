import { describe, expect, it } from 'vitest';
import { carry } from './carry';

describe('a question carried to the new version of its note', () => {
  it('is taken once, and only by the same note', () => {
    carry.put({ slug: 'fuo', anchor: { block: 'b1' }, question: 'How do I tell?' });
    expect(carry.take('dka')).toBeNull();
    expect(carry.take('fuo')?.question).toBe('How do I tell?');
    expect(carry.take('fuo')).toBeNull();
  });
});
