import { describe, expect, it } from 'vitest';
import { TokenBucket } from './token-bucket';

describe('a token bucket', () => {
  it('spends the burst, refuses past it without taking, and refills by the minute', () => {
    const b = new TokenBucket(30_000, 300_000);
    expect(b.take('d', 299_900, 0)).toBe(true);
    expect(b.take('d', 101, 0)).toBe(false);
    expect(b.take('d', 100, 0)).toBe(true);
    expect(b.take('d', 1, 0)).toBe(false);
    expect(b.take('d', 15_000, 30_000)).toBe(true);
    expect(b.take('d', 1, 30_000)).toBe(false);
    expect(b.take('d', 300_000, 630_000)).toBe(true);
    expect(b.take('d', 300_000, 1_000_000_000)).toBe(true);
    expect(b.take('d', 1, 1_000_000_000)).toBe(false);
    // A clock that steps back neither refills nor drains.
    expect(b.take('d', 1, 5)).toBe(false);
    expect(b.take('d', 500, 1_000_001_000)).toBe(true);
  });
  it('keeps each key apart, and forgets full keys first when it holds too many', () => {
    const b = new TokenBucket(60, 10, 2);
    expect(b.take('a', 10, 0)).toBe(true);
    expect(b.take('b', 1, 0)).toBe(true);
    expect(b.take('a', 1, 0)).toBe(false);
    expect(b.take('c', 10, 60_000)).toBe(true);
    expect(b.take('a', 1, 60_000)).toBe(true);
  });
});
