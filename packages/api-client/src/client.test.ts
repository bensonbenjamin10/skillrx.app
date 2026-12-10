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
