import type { Session } from '@skillrx/contracts';
import { describe, expect, it } from 'vitest';
import { SessionManager, type SessionStore } from './session';

const T0 = Date.parse('2026-12-10T10:00:00Z');
const session = (n: number, accessMsLeft: number): Session => ({
  accessToken: `access-${n}`,
  accessExpiresAt: new Date(T0 + accessMsLeft).toISOString(),
  refreshToken: `refresh-token-number-${n}-xxxxxxxx`,
  refreshExpiresAt: new Date(T0 + 30 * 86_400_000).toISOString(),
  doctor: { id: '6f1c0c8e-2b9a-4b8e-9d4e-0d2a5f3c1a11', displayName: null, isNew: false },
});
const memStore = (initial: Session | null): SessionStore & { value: Session | null } => {
  const s = {
    value: initial,
    load: async () => s.value,
    save: async (v: Session) => { s.value = v; },
    clear: async () => { s.value = null; },
  };
  return s;
};
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status });
const err = (status: number, code: string) => json(status, { error: { code, message: code, traceId: 't' } });

describe('SessionManager', () => {
  it('returns the stored token while it is fresh, without calling the API', async () => {
    let calls = 0;
    const f = (async () => { calls += 1; return json(500, {}); }) as unknown as typeof fetch;
    const m = new SessionManager({ baseUrl: 'http://x', fetch: f }, memStore(session(1, 10 * 60_000)), undefined, () => T0);
    expect(await m.getToken()).toBe('access-1');
    expect(calls).toBe(0);
  });
  it('refreshes once for many callers when the token is about to expire, and saves the result', async () => {
    let calls = 0;
    const f = (async () => { calls += 1; return json(200, session(2, 15 * 60_000)); }) as unknown as typeof fetch;
    const store = memStore(session(1, 30_000));
    const m = new SessionManager({ baseUrl: 'http://x', fetch: f }, store, undefined, () => T0);
    const tokens = await Promise.all([m.getToken(), m.getToken(), m.getToken()]);
    expect(tokens).toEqual(['access-2', 'access-2', 'access-2']);
    expect(calls).toBe(1);
    expect(store.value?.accessToken).toBe('access-2');
  });
  it('on CONFLICT uses the session another tab already saved, and does not sign out', async () => {
    const store = memStore(session(1, 0));
    let signedOut = false;
    const f = (async () => { store.value = session(3, 15 * 60_000); return err(409, 'CONFLICT'); }) as unknown as typeof fetch;
    const m = new SessionManager({ baseUrl: 'http://x', fetch: f }, store, () => { signedOut = true; }, () => T0);
    expect(await m.getToken()).toBe('access-3');
    expect(signedOut).toBe(false);
  });
  it('on UNAUTHENTICATED clears the session and reports sign-out', async () => {
    const store = memStore(session(1, 0));
    let signedOut = false;
    const f = (async () => err(401, 'UNAUTHENTICATED')) as unknown as typeof fetch;
    const m = new SessionManager({ baseUrl: 'http://x', fetch: f }, store, () => { signedOut = true; }, () => T0);
    expect(await m.getToken()).toBeNull();
    expect(signedOut).toBe(true);
    expect(store.value).toBeNull();
  });
  it('keeps the session when the network fails', async () => {
    const store = memStore(session(1, 0));
    const f = (async () => { throw new TypeError('offline'); }) as unknown as typeof fetch;
    const m = new SessionManager({ baseUrl: 'http://x', fetch: f }, store, undefined, () => T0);
    await expect(m.getToken()).rejects.toMatchObject({ code: 'NETWORK' });
    expect(store.value?.accessToken).toBe('access-1');
  });
  it('two managers on one store (two web tabs) never spend the same refresh token', async () => {
    const store = memStore(session(1, 30_000));
    const spent: string[] = [];
    let n = 1;
    const f = (async (_u: string, init: RequestInit) => {
      spent.push((JSON.parse(String(init.body)) as { refreshToken: string }).refreshToken);
      n += 1;
      return json(200, session(n, 15 * 60_000));
    }) as unknown as typeof fetch;
    const a = new SessionManager({ baseUrl: 'http://x', fetch: f }, store, undefined, () => T0);
    const b = new SessionManager({ baseUrl: 'http://x', fetch: f }, store, undefined, () => T0);
    await a.stored();
    await b.stored();
    expect(await b.getToken()).toBe('access-2');
    expect(await a.getToken()).toBe('access-2'); // adopts B's fresh session instead of spending token 1 again
    expect(spent).toEqual([session(1, 0).refreshToken]);
  });
  it('signs out when another tab already signed out', async () => {
    const store = memStore(session(1, 30_000));
    let signedOut = false;
    const m = new SessionManager({ baseUrl: 'http://x', fetch: (async () => json(500, {})) as unknown as typeof fetch }, store, () => { signedOut = true; }, () => T0);
    await m.stored();
    store.value = null;
    expect(await m.getToken()).toBeNull();
    expect(signedOut).toBe(true);
  });
  it('keeps the session when the store cannot be read during a refresh', async () => {
    const store = memStore(session(1, 30_000));
    let signedOut = false;
    const m = new SessionManager({ baseUrl: 'http://x', fetch: (async () => json(500, {})) as unknown as typeof fetch }, store, () => { signedOut = true; }, () => T0);
    await m.stored();
    store.load = async () => { throw new Error('keychain locked'); };
    await expect(m.getToken()).rejects.toThrow('keychain locked');
    expect(signedOut).toBe(false);
    expect(store.value?.accessToken).toBe('access-1');
  });
});

describe('SessionManager on the web (httpOnly refresh cookie)', () => {
  const cookieSession = (n: number): Session => {
    const s: Session = { ...session(n, 15 * 60_000) };
    delete s.refreshToken;
    return s;
  };
  const web = { baseUrl: 'http://x', webCookie: true, credentials: 'include' as const, headers: { 'x-skillrx-client': 'web' } };
  const recorder = (answers: Array<() => Response>) => {
    const bodies: unknown[] = [];
    const urls: string[] = [];
    const f = (async (u: string, init: RequestInit) => {
      urls.push(u);
      bodies.push(JSON.parse(String(init.body)));
      return answers.shift()!();
    }) as unknown as typeof fetch;
    return { f, bodies, urls };
  };

  it('after a reload, restores the session from the cookie, once for many callers', async () => {
    const r = recorder([() => json(200, cookieSession(2))]);
    const m = new SessionManager({ ...web, fetch: r.f }, memStore(null), undefined, () => T0);
    const [a, b] = await Promise.all([m.stored(), m.getToken()]);
    expect(a?.accessToken).toBe('access-2');
    expect(b).toBe('access-2');
    expect(r.bodies).toEqual([{}]);
  });
  it('no cookie after a reload means signed out, without reporting a sign-out', async () => {
    let signedOut = false;
    const r = recorder([() => err(401, 'UNAUTHENTICATED')]);
    const m = new SessionManager({ ...web, fetch: r.f }, memStore(null), () => { signedOut = true; }, () => T0);
    expect(await m.stored()).toBeNull();
    expect(signedOut).toBe(false);
  });
  it('a network failure at reload is not "signed out": it throws, so the app can offer a retry', async () => {
    const f = (async () => { throw new TypeError('offline'); }) as unknown as typeof fetch;
    const m = new SessionManager({ ...web, fetch: f }, memStore(null), undefined, () => T0);
    await expect(m.stored()).rejects.toMatchObject({ code: 'NETWORK' });
  });
  it('after verify, spends the token by the cookie at once, so no refresh token stays in memory', async () => {
    const store = memStore(null);
    const r = recorder([() => json(200, cookieSession(2))]);
    const m = new SessionManager({ ...web, fetch: r.f }, store, undefined, () => T0);
    await m.signedIn(session(1, 15 * 60_000));
    expect(r.bodies).toEqual([{}]);
    expect(store.value?.refreshToken).toBeUndefined();
    expect(await m.getToken()).toBe('access-2');
  });
  it('when the browser refused the cookie, keeps the token in memory and refreshes with it after the cookie fails', async () => {
    const r = recorder([() => err(401, 'UNAUTHENTICATED'), () => err(401, 'UNAUTHENTICATED'), () => json(200, session(3, 15 * 60_000))]);
    const m = new SessionManager({ ...web, fetch: r.f }, memStore(null), undefined, () => T0);
    await m.signedIn(session(1, 0));
    expect(await m.getToken()).toBe('access-3');
    expect(r.bodies).toEqual([{}, {}, { refreshToken: session(1, 0).refreshToken }]);
  });
  it('two tabs: a memory token another tab spent through the cookie is never sent, so the family survives', async () => {
    // A server with one shared cookie jar: spending a spent token (outside the race window) revokes the family.
    let cookie: string | null = 't1';
    const spent = new Set<string>();
    let revoked = false;
    let n = 1;
    const f = (async (_u: string, init: RequestInit) => {
      const body = JSON.parse(String(init.body)) as { refreshToken?: string };
      const token = body.refreshToken ?? cookie;
      if (n === 1 && !body.refreshToken) { n += 1; throw new TypeError('offline'); } // tab A's probe after verify is lost
      if (!token || revoked) return err(401, 'UNAUTHENTICATED');
      if (spent.has(token)) { revoked = true; return err(401, 'UNAUTHENTICATED'); }
      spent.add(token);
      n += 1;
      cookie = `t${n}`;
      const next: Session = { ...session(n, 15 * 60_000) };
      if (!body.refreshToken) delete next.refreshToken;
      else next.refreshToken = cookie;
      return json(200, next);
    }) as unknown as typeof fetch;
    const a = new SessionManager({ ...web, fetch: f }, memStore(null), undefined, () => T0);
    await a.signedIn({ ...session(1, 0), refreshToken: 't1' }); // probe failed: tab A keeps t1 in memory
    const b = new SessionManager({ ...web, fetch: f }, memStore(null), undefined, () => T0);
    expect(await b.stored()).not.toBeNull(); // tab B (a reload) restores from the cookie, spending t1
    expect(await a.getToken()).toBeTruthy(); // tab A refreshes by the cookie, not with its stale t1
    expect(revoked).toBe(false);
  });
  it('after a reload, a CONFLICT (another tab restoring at the same moment) tries the cookie once more', async () => {
    let signedOut = false;
    const r = recorder([() => err(409, 'CONFLICT'), () => json(200, cookieSession(5))]);
    const m = new SessionManager({ ...web, fetch: r.f }, memStore(null), () => { signedOut = true; }, () => T0);
    expect((await m.stored())?.accessToken).toBe('access-5');
    expect(signedOut).toBe(false);
    expect(r.bodies).toEqual([{}, {}]);
  });
  it('on CONFLICT (another tab rotated the shared cookie) tries the cookie once more', async () => {
    let signedOut = false;
    const expiring: Session = { ...cookieSession(1), accessExpiresAt: new Date(T0).toISOString() };
    const r = recorder([() => err(409, 'CONFLICT'), () => json(200, cookieSession(4))]);
    const m = new SessionManager({ ...web, fetch: r.f }, memStore(expiring), () => { signedOut = true; }, () => T0);
    expect(await m.getToken()).toBe('access-4');
    expect(signedOut).toBe(false);
    expect(r.bodies).toEqual([{}, {}]);
  });
  it('sign-out asks the server to revoke and clear the cookie, even with nothing in memory', async () => {
    const r = recorder([() => err(401, 'UNAUTHENTICATED'), () => json(200, { ok: true })]);
    const m = new SessionManager({ ...web, fetch: r.f }, memStore(null), undefined, () => T0);
    await m.signOut();
    expect(r.urls.at(-1)).toBe('http://x/v1/auth/sign-out');
    expect(r.bodies.at(-1)).toEqual({});
  });
  it('sign-out carries the install’s push token, so its reminders stop', async () => {
    const r = recorder([() => err(401, 'UNAUTHENTICATED'), () => json(200, { ok: true })]);
    const m = new SessionManager({ ...web, fetch: r.f }, memStore(null), undefined, () => T0);
    expect(await m.signOut('ExponentPushToken[abc]')).toBeNull();
    expect(r.bodies.at(-1)).toEqual({ pushToken: 'ExponentPushToken[abc]' });
  });
  it('a sign-out the server never got (offline) is handed back to send again on a later start; any answer ends it', async () => {
    const offline = (() => Promise.reject(new TypeError('Network request failed'))) as unknown as typeof fetch;
    const m = new SessionManager({ ...web, fetch: offline }, memStore(null), undefined, () => T0);
    const owed = await m.signOut('ExponentPushToken[abc]');
    expect(owed).toEqual({ pushToken: 'ExponentPushToken[abc]' });
    expect(await m.retrySignOut(owed!)).toBe(false);
    const r = recorder([() => err(401, 'UNAUTHENTICATED')]);
    const later = new SessionManager({ ...web, fetch: r.f }, memStore(null), undefined, () => T0);
    expect(await later.retrySignOut(owed!)).toBe(true);
    expect(r.bodies.at(-1)).toEqual({ pushToken: 'ExponentPushToken[abc]' });
  });
});
