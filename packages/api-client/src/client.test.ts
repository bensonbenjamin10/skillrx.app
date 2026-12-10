import { describe, expect, it } from 'vitest';
import { ApiCallError, createClient } from './index';

const fakeFetch = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  (async () => new Response(JSON.stringify(body), { status, headers })) as typeof fetch;

describe('api client', () => {
  it('returns a parsed health response', async () => {
    const c = createClient({ baseUrl: 'http://x', fetch: fakeFetch(200, { status: 'ok', database: 'up', version: '1' }) });
    await expect(c.ops.health()).resolves.toEqual({ status: 'ok', database: 'up', version: '1' });
  });
  it('throws the server typed code and trace id', async () => {
    const c = createClient({
      baseUrl: 'http://x',
      fetch: fakeFetch(503, { error: { code: 'DEPENDENCY_UNAVAILABLE', message: 'db', traceId: 't-1' } }),
    });
    await expect(c.ops.health()).rejects.toMatchObject({ code: 'DEPENDENCY_UNAVAILABLE', traceId: 't-1', status: 503 });
  });
  it('rejects a response that breaks its contract', async () => {
    const c = createClient({ baseUrl: 'http://x', fetch: fakeFetch(200, { status: 'fine' }) });
    await expect(c.ops.health()).rejects.toBeInstanceOf(ApiCallError);
  });
  it('sends the bearer token when signed in', async () => {
    let auth: string | null = null;
    const f = (async (_u: string, init: RequestInit) => {
      auth = new Headers(init.headers).get('authorization');
      return new Response(JSON.stringify({ status: 'ok', database: 'up', version: '1' }), { status: 200 });
    }) as unknown as typeof fetch;
    await createClient({ baseUrl: 'http://x', fetch: f, getToken: () => 'tok' }).ops.health();
    expect(auth).toBe('Bearer tok');
  });
});

describe('client shape', () => {
  it('has a method for every contract route', async () => {
    const { routes } = await import('@skillrx/contracts');
    const c = createClient({ baseUrl: 'http://x' }) as unknown as Record<string, Record<string, unknown>>;
    for (const [ctx, group] of Object.entries(routes))
      for (const name of Object.keys(group)) expect(typeof c[ctx]?.[name]).toBe('function');
  });
  it('reports a timeout as TIMEOUT', async () => {
    const slow = ((_u: string, init: RequestInit) =>
      new Promise((_r, rej) => init.signal?.addEventListener('abort', () => rej(init.signal?.reason)))) as unknown as typeof fetch;
    await expect(createClient({ baseUrl: 'http://x', fetch: slow, timeoutMs: 20 }).ops.health()).rejects.toMatchObject({ code: 'TIMEOUT' });
  });
});
