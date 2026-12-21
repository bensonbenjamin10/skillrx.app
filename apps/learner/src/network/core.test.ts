import { createClient } from '@skillrx/api-client';
import { describe, expect, it, vi } from 'vitest';
import { cameBack, createFlag, networkWiring, observedFetch } from './core';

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
  it('a read whose first try drops and whose retry answers never shows offline, as the app wires it (RCA build 4)', async () => {
    const flag = createFlag(true);
    const seen: boolean[] = [];
    flag.subscribe(() => seen.push(flag.get()));
    let n = 0;
    const drops = (async () => {
      if (n++ === 0) throw new TypeError('Network request failed');
      return new Response(JSON.stringify({ status: 'ok', database: 'up', version: '1' }), { status: 200 });
    }) as unknown as typeof fetch;
    // The app's client: the plain fetch, and the whole call's outcome to the flag (SessionProvider).
    await createClient({ baseUrl: 'http://x', fetch: drops, retryDelaysMs: [0], onNetwork: flag.set }).ops.health();
    expect(n).toBe(2);
    expect(seen).toEqual([]);
    expect(flag.get()).toBe(true);
    // Per fetch, as before build 4, the same read flashed offline and back.
    n = 0;
    await createClient({ baseUrl: 'http://x', fetch: observedFetch(drops, flag.set), retryDelaysMs: [0] }).ops.health();
    expect(seen).toEqual([false, true]);
    // A read that never gets an answer does say offline, once.
    seen.length = 0;
    const down = (async () => Promise.reject(new TypeError('Network request failed'))) as unknown as typeof fetch;
    await expect(createClient({ baseUrl: 'http://x', fetch: down, retryDelaysMs: [0, 0], onNetwork: flag.set }).ops.health()).rejects.toMatchObject({ code: 'NETWORK' });
    expect(seen).toEqual([false]);
  });
  it("wires the app's client to the whole call and one-try calls to each fetch (review LOW-6)", async () => {
    const flag = createFlag(true);
    const seen: boolean[] = [];
    flag.subscribe(() => seen.push(flag.get()));
    const status = { observe: (f: typeof fetch) => observedFetch(f, flag.set), report: flag.set };
    let n = 0;
    const drops = (async () => {
      if (n++ === 0) throw new TypeError('Network request failed');
      return new Response(JSON.stringify({ status: 'ok', database: 'up', version: '1' }), { status: 200 });
    }) as unknown as typeof fetch;
    const w = networkWiring(status, drops);
    // The app's client gets the plain fetch, never the per-fetch observer, and reports through `report`.
    expect(w.app.fetch).toBe(drops);
    expect(w.app.onNetwork).toBe(flag.set);
    await createClient({ baseUrl: 'http://x', retryDelaysMs: [0], ...w.app }).ops.health();
    expect(seen).toEqual([]);
    // A one-try call (the probe) tells each fetch: dropped, then back.
    n = 0;
    await expect(createClient({ baseUrl: 'http://x', readRetries: 0, ...w.once }).ops.health()).rejects.toMatchObject({ code: 'NETWORK' });
    await createClient({ baseUrl: 'http://x', readRetries: 0, ...w.once }).ops.health();
    expect(seen).toEqual([false, true]);
  });
  it('retries only on the way back online', () => {
    expect(cameBack(false, true)).toBe(true);
    expect(cameBack(true, true)).toBe(false);
    expect(cameBack(true, false)).toBe(false);
  });
});
