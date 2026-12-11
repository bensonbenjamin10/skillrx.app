import { describe, expect, it, vi } from 'vitest';
import { cameBack, createFlag, observedFetch } from './core';

describe('network status', () => {
  it('tells listeners only about real changes', () => {
    const f = createFlag(true);
    const l = vi.fn();
    const off = f.subscribe(l);
    f.set(true);
    f.set(false);
    f.set(false);
    expect(l).toHaveBeenCalledTimes(1);
    off();
    f.set(true);
    expect(l).toHaveBeenCalledTimes(1);
    expect(f.get()).toBe(true);
  });
  it('infers online from any answer and offline from a call that got none, passing results through', async () => {
    const report = vi.fn();
    const ok = observedFetch(vi.fn(async () => new Response('{}', { status: 500 })), report);
    expect((await ok('x')).status).toBe(500);
    expect(report).toHaveBeenLastCalledWith(true);
    const down = observedFetch(vi.fn(async () => Promise.reject(new TypeError('Network request failed'))), report);
    await expect(down('x')).rejects.toThrow('Network request failed');
    expect(report).toHaveBeenLastCalledWith(false);
  });
  it('retries only on the way back online', () => {
    expect(cameBack(false, true)).toBe(true);
    expect(cameBack(true, true)).toBe(false);
    expect(cameBack(true, false)).toBe(false);
  });
});
