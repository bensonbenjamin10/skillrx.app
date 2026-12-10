import { describe, expect, it } from 'vitest';
import { reachedEnd } from './reading';

describe('proof of reading', () => {
  const key = { endBlockIds: ['b8', 'b9', 'b7'] };
  it('passes a place on a block that ends the note', () => {
    expect(reachedEnd(key, { blockId: 'b9' })).toBe(true);
    expect(reachedEnd(key, { blockId: 'b7' })).toBe(true);
  });
  it('refuses no place, or a place before the end', () => {
    expect(reachedEnd(key, null)).toBe(false);
    expect(reachedEnd(key, { blockId: 'b2' })).toBe(false);
  });
});
