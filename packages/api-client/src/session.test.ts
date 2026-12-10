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
});
