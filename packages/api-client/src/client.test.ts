import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { ApiCallError, badResponseIssues, call, createClient, type BadResponseReport } from './index';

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
    const c = createClient({ baseUrl: 'http://x', fetch: fakeFetch(200, { status: 'fine' }), onBadResponse: () => undefined });
    await expect(c.ops.health()).rejects.toBeInstanceOf(ApiCallError);
  });
  it('names the route and the fields of a response that breaks its contract, and none of its values', async () => {
    const reports: BadResponseReport[] = [];
    const c = createClient({
      baseUrl: 'http://x',
      fetch: fakeFetch(200, { status: 'a-secret-value', database: 7 }, { 'x-trace-id': 't-9' }),
      onBadResponse: (r) => reports.push(r),
    });
    const e = await c.ops.health().then(
      () => null,
      (x: unknown) => x as ApiCallError,
    );
    expect(e).toMatchObject({ code: 'BAD_RESPONSE', status: 200 });
    expect(reports).toHaveLength(1);
    expect(reports[0]).toMatchObject({ method: 'GET', path: '/v1/health', status: 200 });
    const paths = reports[0]!.issues.map((i) => i.path);
    expect(paths).toEqual(expect.arrayContaining(['status', 'database', 'version']));
    expect(e!.issues).toEqual(reports[0]!.issues);
    expect(JSON.stringify(reports[0])).not.toContain('a-secret-value');
    expect(JSON.stringify(reports[0])).not.toContain('7');
  });
  it('says a fault in every row of a list once, and at most ten faults', () => {
    const rows = z.object({ rows: z.array(z.object({ id: z.string(), n: z.number() })) });
    const bad = rows.safeParse({ rows: Array.from({ length: 40 }, () => ({ id: 5, n: 'x' })) });
    expect(bad.success).toBe(false);
    expect(badResponseIssues(bad.error!)).toEqual([
      { path: 'rows.[].id', message: 'invalid_type: expected string' },
      { path: 'rows.[].n', message: 'invalid_type: expected number' },
    ]);
    const wide = z.object(Object.fromEntries(Array.from({ length: 30 }, (_, i) => [`f${i}`, z.string()])));
    expect(badResponseIssues(wide.safeParse({}).error!)).toHaveLength(10);
    expect(badResponseIssues(z.string().safeParse(3).error!)).toEqual([{ path: '(root)', message: 'invalid_type: expected string' }]);
  });
  it('copies nothing the server sent: not a key it does not know, a record key, zod’s message, or a refinement’s', () => {
    // An unknown key: zod's own message names it, so a build that logged messages would fail here.
    const strict = z.strictObject({ a: z.string() }).safeParse({ a: 'x', SECRET_KEY: 1 });
    expect(badResponseIssues(strict.error!)).toEqual([{ path: '(root)', message: 'unrecognized_keys' }]);
    // A record's key is the server's data (here a phone number): it is `{}` in the path.
    const byPhone = z.object({ m: z.record(z.string(), z.number()) }).safeParse({ m: { '+919876543210': 'x', 'free text key': 'y' } });
    expect(badResponseIssues(byPhone.error!)).toEqual([{ path: 'm.{}', message: 'invalid_type: expected number' }]);
    // A refinement's message, and a custom issue's `expected`, can be built from the value.
    const refined = z
      .object({ token: z.string() })
      .superRefine((v, ctx) => ctx.addIssue({ code: 'custom', message: `bad ${v.token}`, path: ['token'], expected: v.token } as never))
      .safeParse({ token: 'TOKEN123' });
    const said = badResponseIssues(refined.error!);
    expect(said).toEqual([{ path: 'token', message: 'custom' }]);
    for (const out of [strict, byPhone, refined]) {
      const text = JSON.stringify(badResponseIssues(out.error!));
      for (const secret of ['SECRET_KEY', '919876543210', 'free text', 'TOKEN123']) expect(text).not.toContain(secret);
    }
  });
  it('names the field inside a union, by the member that came closest, and what a format or a size wanted', () => {
    const u = z.object({ a: z.union([z.object({ kind: z.literal('x'), n: z.number() }), z.object({ kind: z.literal('y'), s: z.string(), t: z.string(), w: z.string() })]) });
    expect(badResponseIssues(u.safeParse({ a: { kind: 'x', n: 'no' } }).error!)).toEqual([{ path: 'a.n', message: 'invalid_type: expected number' }]);
    const f = z.object({ at: z.iso.datetime(), name: z.string().min(2), list: z.array(z.string()).max(1) });
    expect(badResponseIssues(f.safeParse({ at: 'yesterday', name: 'a', list: ['a', 'b'] }).error!)).toEqual([
      { path: 'at', message: 'invalid_format: datetime' },
      { path: 'name', message: 'too_small: string' },
      { path: 'list', message: 'too_big: array' },
    ]);
  });
  it('reports an error that is not ours: a page from the host, and an error code this build does not know', async () => {
    const reports: BadResponseReport[] = [];
    const page = (async () => new Response('<html>502 Bad Gateway</html>', { status: 502 })) as typeof fetch;
    await expect(createClient({ baseUrl: 'http://x', fetch: page, onBadResponse: (r) => reports.push(r) }).ops.health()).rejects.toMatchObject({ code: 'BAD_RESPONSE', status: 502 });
    expect(reports[0]).toEqual({ method: 'GET', path: '/v1/health', status: 502, traceId: null, json: false, issues: [] });
    const newer = createClient({ baseUrl: 'http://x', fetch: fakeFetch(409, { error: { code: 'A_CODE_FROM_NEXT_YEAR', message: 'm', traceId: 't-2' } }), onBadResponse: (r) => reports.push(r) });
    await expect(newer.ops.health()).rejects.toMatchObject({ code: 'BAD_RESPONSE', status: 409 });
    expect(reports[1]).toMatchObject({ status: 409, json: true, issues: [{ path: 'error.code', message: 'invalid_value' }] });
    expect(JSON.stringify(reports[1])).not.toContain('A_CODE_FROM_NEXT_YEAR');
  });
  it('still throws its own error when the host’s report handler throws', async () => {
    const c = createClient({
      baseUrl: 'http://x',
      fetch: fakeFetch(200, { status: 'fine' }),
      onBadResponse: () => {
        throw new Error('the host’s logger broke');
      },
    });
    const warn = console.warn;
    const warned: unknown[][] = [];
    console.warn = (...a: unknown[]) => void warned.push(a);
    try {
      await expect(c.ops.health()).rejects.toMatchObject({ code: 'BAD_RESPONSE' });
    } finally {
      console.warn = warn;
    }
    expect(warned).toHaveLength(1);
    expect(warned[0]![0]).toBe('BAD_RESPONSE');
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
    await expect(createClient({ baseUrl: 'http://x', fetch: slow, timeoutMs: 20, readRetries: 0 }).ops.health()).rejects.toMatchObject({ code: 'TIMEOUT' });
  });
});

describe('retrying a read (RCA 16 Dec: weak Wi-Fi turned slowness into errors)', () => {
  const ok = { status: 'ok', database: 'up', version: '1' };
  const fast = { baseUrl: 'http://x', retryDelaysMs: [0, 0] };
  /** Answers with each step in turn: a thrown error, a cut body, or a JSON body. */
  const steps = (...seq: Array<'drop' | 'cut' | 'lost' | 'timeout' | 'ok' | 'error503'>) => {
    let n = 0;
    const f = (async (_u: string, init: RequestInit) => {
      const step = seq[Math.min(n++, seq.length - 1)];
      if (step === 'drop') throw new TypeError('Network request failed');
      if (step === 'timeout') return new Promise((_r, rej) => init.signal?.addEventListener('abort', () => rej(init.signal?.reason)));
      if (step === 'cut') return new Response('{"status":"o', { status: 200 });
      // The headers arrive, then the body is lost on the way.
      if (step === 'lost') return { ok: true, status: 200, headers: new Headers(), json: async () => Promise.reject(new TypeError('Network request failed')) };
      if (step === 'error503') return new Response(JSON.stringify({ error: { code: 'DEPENDENCY_UNAVAILABLE', message: 'db', traceId: 't' } }), { status: 503 });
      return new Response(JSON.stringify(ok), { status: 200 });
    }) as unknown as typeof fetch;
    return { f, tries: () => n };
  };
  it('tries a GET again after a dropped connection, a timeout or a cut body, and returns the answer', async () => {
    for (const first of ['drop', 'cut'] as const) {
      const s = steps(first, 'ok');
      await expect(createClient({ ...fast, fetch: s.f }).ops.health()).resolves.toEqual(ok);
      expect(s.tries()).toBe(2);
    }
    const t = steps('timeout', 'timeout', 'ok');
    await expect(createClient({ ...fast, fetch: t.f, timeoutMs: 10 }).ops.health()).resolves.toEqual(ok);
    expect(t.tries()).toBe(3);
  });
  it('gives up after two extra tries with the last failure, and reports a cut body only once', async () => {
    const d = steps('drop');
    await expect(createClient({ ...fast, fetch: d.f }).ops.health()).rejects.toMatchObject({ code: 'NETWORK' });
    expect(d.tries()).toBe(3);
    const reports: BadResponseReport[] = [];
    const c = steps('cut');
    await expect(createClient({ ...fast, fetch: c.f, onBadResponse: (r) => reports.push(r) }).ops.health()).rejects.toMatchObject({ code: 'BAD_RESPONSE' });
    expect(c.tries()).toBe(3);
    expect(reports).toHaveLength(1);
  });
  it('says each extra try, with why the last one failed', async () => {
    const seen: unknown[] = [];
    const s = steps('drop', 'cut', 'ok');
    await createClient({ ...fast, fetch: s.f, onRetry: (r) => seen.push(r) }).ops.health();
    expect(seen).toEqual([
      { method: 'GET', path: '/v1/health', nextTry: 2, reason: 'NETWORK' },
      { method: 'GET', path: '/v1/health', nextTry: 3, reason: 'CUT_BODY' },
    ]);
  });
  it('stops trying at the overall deadline', async () => {
    const t = steps('timeout');
    const started = Date.now();
    const c = createClient({ ...fast, fetch: t.f, timeoutMs: 50, readDeadlineMs: 60 });
    await expect(c.ops.health()).rejects.toMatchObject({ code: 'TIMEOUT' });
    expect(t.tries()).toBe(1);
    expect(Date.now() - started).toBeLessThan(1000);
  });
  it('calls a body lost on the way (a timeout mid-body) TIMEOUT, not a bad response', async () => {
    const lost = (async () => ({
      ok: true,
      status: 200,
      headers: new Headers({ 'x-trace-id': 't-5' }),
      json: async () => {
        throw Object.assign(new Error('Aborted'), { name: 'AbortError' });
      },
    })) as unknown as typeof fetch;
    const reports: BadResponseReport[] = [];
    const c = createClient({ baseUrl: 'http://x', fetch: lost, readRetries: 0, onBadResponse: (r) => reports.push(r) });
    await expect(c.ops.health()).rejects.toMatchObject({ code: 'TIMEOUT', traceId: 't-5' });
    expect(reports).toHaveLength(0);
  });
  it('tells the network once per call, not per try: a read a retry recovers never says unheard (RCA build 4)', async () => {
    const heard: boolean[] = [];
    const onNetwork = (h: boolean) => heard.push(h);
    // Two dropped tries, then the answer: one word, heard.
    await createClient({ ...fast, fetch: steps('drop', 'drop', 'ok').f, onNetwork }).ops.health();
    expect(heard).toEqual([true]);
    // Every try dropped: one word, unheard, as the call fails.
    heard.length = 0;
    await expect(createClient({ ...fast, fetch: steps('drop').f, onNetwork }).ops.health()).rejects.toMatchObject({ code: 'NETWORK' });
    expect(heard).toEqual([false]);
    // The server's own error is an answer: heard.
    heard.length = 0;
    await expect(createClient({ ...fast, fetch: steps('error503').f, onNetwork }).ops.health()).rejects.toMatchObject({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect(heard).toEqual([true]);
    // A write is one try: dropped, unheard.
    heard.length = 0;
    const post = { method: 'POST', path: '/v1/x', response: z.object({ status: z.string() }) } as const;
    await expect(call({ ...fast, fetch: steps('drop').f, onNetwork }, post)).rejects.toMatchObject({ code: 'NETWORK' });
    expect(heard).toEqual([false]);
  });
  it('counts headers that arrived as heard, even when the body was then lost', async () => {
    const lost = (async () => ({
      ok: true,
      status: 200,
      headers: new Headers(),
      json: async () => {
        throw Object.assign(new Error('Aborted'), { name: 'AbortError' });
      },
    })) as unknown as typeof fetch;
    const heard: boolean[] = [];
    await expect(createClient({ baseUrl: 'http://x', fetch: lost, readRetries: 0, onNetwork: (h) => heard.push(h) }).ops.health()).rejects.toMatchObject({ code: 'TIMEOUT' });
    expect(heard).toEqual([true]);
  });
  it("tells the last try's outcome, not whether any try was heard (RCA build 4 review, LOW-1)", async () => {
    const heard: boolean[] = [];
    const onNetwork = (h: boolean) => heard.push(h);
    // The headers came, the body was lost, then the line dropped for good: the device has just gone offline.
    await expect(createClient({ ...fast, fetch: steps('lost', 'drop', 'drop').f, onNetwork }).ops.health()).rejects.toMatchObject({ code: 'NETWORK' });
    expect(heard).toEqual([false]);
    // Dropped, then headers with a lost body on the last try: heard.
    heard.length = 0;
    await expect(createClient({ ...fast, fetch: steps('drop', 'drop', 'lost').f, onNetwork }).ops.health()).rejects.toMatchObject({ code: 'NETWORK' });
    expect(heard).toEqual([true]);
    // A read a retry recovers still ends heard.
    heard.length = 0;
    await createClient({ ...fast, fetch: steps('lost', 'ok').f, onNetwork }).ops.health();
    expect(heard).toEqual([true]);
  });
  it("never repeats a server's own answer, or a write", async () => {
    const e = steps('error503', 'ok');
    await expect(createClient({ ...fast, fetch: e.f }).ops.health()).rejects.toMatchObject({ code: 'DEPENDENCY_UNAVAILABLE' });
    expect(e.tries()).toBe(1);
    const w = steps('drop', 'ok');
    const post = { method: 'POST', path: '/v1/x', response: z.object({ status: z.string() }) } as const;
    await expect(call({ ...fast, fetch: w.f }, post)).rejects.toMatchObject({ code: 'NETWORK' });
    expect(w.tries()).toBe(1);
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
  it("sends a GET's query after its path, leaving out keys it was not given", async () => {
    const urls: string[] = [];
    const f = (async (u: string) => {
      urls.push(u);
      return new Response(JSON.stringify({ inThisNote: [], otherNotes: [], otherNotesTotal: 0 }), { status: 200 });
    }) as unknown as typeof fetch;
    const c = createClient({ baseUrl: 'http://x', fetch: f });
    await c.concepts.places({ slug: 'duke-criteria' }, { from: 'infective-endocarditis' });
    await c.concepts.places({ slug: 'duke-criteria' });
    await c.concepts.places({ slug: 'duke-criteria' }, { from: undefined });
    expect(urls).toEqual(['http://x/v1/concepts/duke-criteria/places?from=infective-endocarditis', 'http://x/v1/concepts/duke-criteria/places', 'http://x/v1/concepts/duke-criteria/places']);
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
