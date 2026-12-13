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

describe('path parameters', () => {
  it('fills and encodes them, and passes the body after them', async () => {
    const seen: Array<{ url: string; body: unknown }> = [];
    const f = (async (u: string, init: RequestInit) => {
      seen.push({ url: u, body: init.body ? JSON.parse(String(init.body)) : undefined });
      return new Response(JSON.stringify({ slug: 'harrisons', title: 'H', edition: '21e', shortLabel: 'H21', specialtyId: 'general-medicine', updatedAt: '2026-12-10T00:00:00.000Z' }), { status: 200 });
    }) as unknown as typeof fetch;
    const c = createClient({ baseUrl: 'http://x/', fetch: f });
    await c.content.upsertBook({ slug: 'harrisons' }, { title: 'H', edition: '21e', shortLabel: 'H21', specialtyId: 'general-medicine' });
    expect(seen[0]).toEqual({ url: 'http://x/v1/admin/content/books/harrisons', body: { title: 'H', edition: '21e', shortLabel: 'H21', specialtyId: 'general-medicine' } });
  });
  it('carries the issues of a refused import', async () => {
    const c = createClient({
      baseUrl: 'http://x',
      fetch: fakeFetch(400, { error: { code: 'VALIDATION_FAILED', message: 'bad', traceId: 't', issues: [{ path: 'blocks.0.id', message: 'dup' }] } }),
    });
    await expect(c.content.books()).rejects.toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'blocks.0.id', message: 'dup' }] });
  });
  it('carries tries left and a lockout end on a refused code', async () => {
    const c = createClient({
      baseUrl: 'http://x',
      fetch: fakeFetch(400, { error: { code: 'CODE_INVALID', message: 'no', traceId: 't', triesLeft: 0, retryAfterSeconds: 480 } }),
    });
    await expect(c.identity.verifySignIn({ phone: '+919876543210', code: '123456', termsVersion: 'v' })).rejects.toMatchObject({ triesLeft: 0, retryAfterSeconds: 480 });
  });
  it("carries the website demo's share on DEMO_LIMIT, and sends the site's key header on the call", async () => {
    let seen: RequestInit | null = null;
    const f = (async (_u: string, init: RequestInit) => {
      seen = init;
      return new Response(JSON.stringify({ error: { code: 'DEMO_LIMIT', message: 'more tomorrow', traceId: 't', left: 2, cap: 'shared', retryAfterSeconds: 3600 } }), { status: 429 });
    }) as unknown as typeof fetch;
    const c = createClient({ baseUrl: 'http://x', fetch: f, headers: { 'x-website-key': 'k'.repeat(32) } });
    await expect(c.publicSite.askDemo({ question: 'Is it itchy?', visitor: 'v'.repeat(16), ip: '49.36.10.5' })).rejects.toMatchObject({ code: 'DEMO_LIMIT', status: 429, left: 2, cap: 'shared', retryAfterSeconds: 3600 });
    expect((seen!.headers as Record<string, string>)['x-website-key']).toBe('k'.repeat(32));
    expect(JSON.parse(seen!.body as string)).toEqual({ question: 'Is it itchy?', visitor: 'v'.repeat(16), ip: '49.36.10.5' });
  });
  it('sends the web header and credentials when configured', async () => {
    let seen: RequestInit | null = null;
    const f = (async (_u: string, init: RequestInit) => {
      seen = init;
      return new Response(JSON.stringify({ status: 'ok', database: 'up', version: '1' }), { status: 200 });
    }) as unknown as typeof fetch;
    await createClient({ baseUrl: 'http://x', fetch: f, headers: { 'x-skillrx-client': 'web' }, credentials: 'include' }).ops.health();
    expect(new Headers(seen!.headers).get('x-skillrx-client')).toBe('web');
    expect(seen!.credentials).toBe('include');
  });
});
