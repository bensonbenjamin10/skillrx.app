import { describe, expect, it, vi } from 'vitest';
import { Hold } from './hold';

describe('a public read is held a short while', () => {
  it('one read for all who ask in that time, each key on its own, then again', async () => {
    const read = vi.fn(async () => 'x');
    const h = new Hold<string>(100);
    await Promise.all([h.get('a', read, 0), h.get('a', read, 99)]);
    expect(read).toHaveBeenCalledTimes(1);
    await h.get('b', read, 50);
    await h.get('a', read, 100);
    expect(read).toHaveBeenCalledTimes(3);
  });

  it('a read that fails is not held', async () => {
    const h = new Hold<string>(100);
    await expect(h.get('a', async () => Promise.reject(new Error('down')), 0)).rejects.toThrow('down');
    expect(await h.get('a', async () => 'up', 1)).toBe('up');
  });
});
