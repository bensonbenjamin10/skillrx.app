import { beforeEach, describe, expect, it } from 'vitest';
import { carry, CARRY_MS } from './carry';

const c = { slug: 'fuo', anchor: { block: 'b1' }, question: 'How do I tell?' };

describe('a question carried to the new version of its note', () => {
  beforeEach(carry.drop);
  it('is taken once, and only by the same note', () => {
    carry.put(c);
    expect(carry.take('dka')).toBeNull();
    expect(carry.take('fuo')?.question).toBe('How do I tell?');
    expect(carry.take('fuo')).toBeNull();
  });
  it('does not wait for long: a reload that failed must not open Ask Rx by itself later (review r2 N-M3)', () => {
    carry.put(c, 1000);
    expect(carry.take('fuo', 1000 + CARRY_MS + 1)).toBeNull();
    expect(carry.take('fuo', 1001)).toBeNull();
  });
  it('is dropped at sign-out', () => {
    carry.put(c);
    carry.drop();
    expect(carry.take('fuo')).toBeNull();
  });
  it('carries a highlight that was not saved to the new note the same way, and drops it at sign-out', () => {
    const m = { slug: 'fuo', picked: { anchor: { block: 'b1', range: [0, 4] as [number, number] }, quote: 'Four' } };
    carry.putMark(m);
    expect(carry.takeMark('dka')).toBeNull();
    expect(carry.takeMark('fuo')?.picked.quote).toBe('Four');
    expect(carry.takeMark('fuo')).toBeNull();
    carry.putMark(m, 1000);
    expect(carry.takeMark('fuo', 1000 + CARRY_MS + 1)).toBeNull();
    carry.putMark(m);
    carry.drop();
    expect(carry.takeMark('fuo')).toBeNull();
  });
});
