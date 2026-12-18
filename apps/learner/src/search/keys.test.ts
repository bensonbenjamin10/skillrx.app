import { describe, expect, it } from 'vitest';
import { stepTo } from './model';

describe('Search keys', () => {
  it('moves through the rows and holds at the ends', () => {
    const k = ['a', 'b', 'c'];
    expect(stepTo(k, null, 1)).toBe('a');
    expect(stepTo(k, null, -1)).toBe('c');
    expect(stepTo(k, 'a', 1)).toBe('b');
    expect(stepTo(k, 'c', 1)).toBe('c');
    expect(stepTo(k, 'a', -1)).toBe('a');
    expect(stepTo(k, 'gone', 1)).toBe('a');
    expect(stepTo([], null, 1)).toBeNull();
  });
});
