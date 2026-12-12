import { describe, expect, it, vi } from 'vitest';
import { createPassStore } from './picturePass';

const at = (iso: string) => new Date(iso).getTime();

describe('the picture pass store', () => {
  it('asks once for many pictures and keeps the pass while it has over 12 hours left', async () => {
    let now = at('2026-12-12T10:00:00Z');
    const fetchPass = vi.fn(async () => ({ pass: 'p1', expiresAt: '2026-12-13T12:00:00.000Z' }));
    const store = createPassStore(fetchPass, () => now);
    expect(store.peek('d1')).toBeNull();
    expect(await Promise.all([store.get('d1'), store.get('d1')])).toEqual(['p1', 'p1']);
    expect(fetchPass).toHaveBeenCalledTimes(1);
    expect(store.peek('d1')).toBe('p1');
    now = at('2026-12-13T00:00:01Z');
    expect(store.peek('d1')).toBeNull();
  });

  it('never hands one doctor\'s pass to another, and does not keep a failure', async () => {
    const fetchPass = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValue({ pass: 'p2', expiresAt: '2030-01-01T00:00:00.000Z' });
    const store = createPassStore(fetchPass, () => at('2026-12-12T10:00:00Z'));
    await expect(store.get('d1')).rejects.toThrow('offline');
    expect(await store.get('d1')).toBe('p2');
    expect(store.peek('d2')).toBeNull();
  });

  it('asks again once a refused pass is dropped', async () => {
    const fetchPass = vi.fn().mockResolvedValueOnce({ pass: 'old', expiresAt: '2030-01-01T00:00:00.000Z' }).mockResolvedValue({ pass: 'new', expiresAt: '2030-01-01T00:00:00.000Z' });
    const store = createPassStore(fetchPass, () => at('2026-12-12T10:00:00Z'));
    expect(await store.get('d1')).toBe('old');
    store.drop('other');
    expect(await store.get('d1')).toBe('old');
    store.drop('old');
    expect(await store.get('d1')).toBe('new');
  });
});
