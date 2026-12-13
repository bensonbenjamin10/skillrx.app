import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SignInService } from '../src/modules/identity/service/sign-in.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const WEB = 'https://learner.test';
const run = String(Date.now()).slice(-8);
// Each network is its own source; the trusted proxy hop reports it in X-Forwarded-For (platform/http.ts).
const A = '203.0.113.10';
const B = '198.51.100.20';
const C = '192.0.2.30';
const D = '203.0.113.40';
const E = '198.51.100.50';
let app: NestFastifyApplication;
let sql: postgres.Sql;

interface Json {
  error: { code: string; message: string; triesLeft?: number; retryAfterSeconds?: number };
  refreshToken?: string;
  accessToken: string;
  [k: string]: unknown;
}
interface Opts { ip?: string; web?: boolean; origin?: string; cookie?: string }
const call = async (path: string, body: unknown, o: Opts = {}) => {
  const headers: Record<string, string> = { 'x-forwarded-for': o.ip ?? A };
  if (o.web) headers['x-skillrx-client'] = 'web';
  if (o.web || o.origin) headers.origin = o.origin ?? WEB;
  if (o.cookie) headers.cookie = o.cookie;
  const res = await app.getHttpAdapter().getInstance().inject({ method: 'POST', url: path, payload: body as object, headers });
  const set = res.headers['set-cookie'];
  return { status: res.statusCode, json: res.json() as Json, cookie: (Array.isArray(set) ? set[0] : set) ?? null, headers: res.headers };
};
const start = (phone: string, ip: string) => call('/v1/auth/start', { phone, channel: 'sms' }, { ip });
const verify = (phone: string, code: string, o: Opts = {}) => call('/v1/auth/verify', { phone, code, termsVersion: TERMS_VERSION }, o);
/** The cookie as the browser would send it back: name=value. */
const jar = (setCookie: string | null) => setCookie!.split(';')[0]!;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  for (const ip of [A, B, C, D, E]) {
    await sql`delete from identity.code_sends where ip = ${ip}`;
    await sql`delete from identity.code_checks where ip = ${ip}`;
  }
  app = await buildTestApp({ DATABASE_URL: url, CORS_ORIGINS: WEB });
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a stranger who knows a number cannot lock its owner out', () => {
  const phone = `+9199${run}`;

  it('refuses a landline before counting or sending', async () => {
    const r = await start('+911123456789', A);
    expect(r.status).toBe(400);
    expect(r.json.error.code).toBe('VALIDATION_FAILED');
  });

  it("a stranger on network A spends only A's share of the phone's sends; the owner on B still gets a code", async () => {
    for (let i = 0; i < 3; i++) expect((await start(phone, A)).status).toBe(200);
    const refused = await start(phone, A);
    expect(refused.status).toBe(429);
    expect(refused.json.error.code).toBe('RATE_LIMITED');
    expect((await start(phone, B)).status).toBe(200);
  });

  it('wrong codes count down the tries, then lock that network out with when to retry', async () => {
    const tries = [];
    for (let i = 0; i < 3; i++) tries.push((await verify(phone, '000001', { ip: A })).json.error);
    expect(tries.map((t) => [t.code, t.triesLeft])).toEqual([['CODE_INVALID', 2], ['CODE_INVALID', 1], ['CODE_INVALID', 0]]);
    expect(tries[2]!.retryAfterSeconds).toBeGreaterThan(500);
    const locked = await verify(phone, CODE, { ip: A });
    expect(locked.status).toBe(429);
    expect(locked.json.error).toMatchObject({ code: 'RATE_LIMITED', message: expect.stringMatching(/Try again in \d+ minutes/) });
    expect(locked.json.error.retryAfterSeconds).toBeGreaterThan(500);
    expect(locked.headers['retry-after']).toBe(String(locked.json.error.retryAfterSeconds));
  });

  it('the owner on network B still has tries, and the right code signs them in', async () => {
    expect((await verify(phone, '000001', { ip: B })).json.error).toMatchObject({ code: 'CODE_INVALID', triesLeft: 1 });
    const ok = await verify(phone, CODE, { ip: B });
    expect(ok.status).toBe(200);
    const [row] = await sql`select outcome from identity.code_checks where phone_e164 = ${phone} and ip = ${B} order by created_at desc limit 1`;
    expect(row?.outcome).toBe('approved');
  });

  it("a phone's own lockout: 5 wrong tries across networks lock every network until the window passes", async () => {
    const other = `+9190${run}`;
    await start(other, A);
    for (let i = 0; i < 3; i++) await verify(other, '000001', { ip: A });
    expect((await verify(other, '000001', { ip: B })).json.error.triesLeft).toBe(1);
    expect((await verify(other, '000001', { ip: B })).json.error).toMatchObject({ triesLeft: 0 });
    expect((await verify(other, CODE, { ip: C })).json.error.code).toBe('RATE_LIMITED');
    // The window passes (the tries age past 10 minutes): a new code can be checked again.
    await sql`update identity.code_checks set created_at = created_at - interval '11 minutes' where phone_e164 = ${other}`;
    await start(other, C);
    expect((await verify(other, CODE, { ip: C })).status).toBe(200);
  });

  it('one network checking codes for many numbers is stopped per network', async () => {
    await start(`+9194${run}`, C);
    await sql`insert into identity.code_checks (phone_e164, ip, outcome) select '+919400000000', ${C}, 'wrong' from generate_series(1, 120)`;
    const r = await verify(`+9194${run}`, '000001', { ip: C });
    expect(r.status).toBe(429);
    expect(r.json.error.message).toMatch(/network/);
    await sql`delete from identity.code_checks where ip = ${C}`;
  });
});

describe('junk checks cannot lock an owner out (review round 1, H1)', () => {
  it('with no code sent, junk from two networks is CODE_EXPIRED, unrecorded; the owner then signs in', async () => {
    const phone = `+9195${run}`;
    for (const ip of [D, E]) for (let i = 0; i < 4; i++) {
      const r = await verify(phone, '000001', { ip });
      expect([r.status, r.json.error.code]).toEqual([410, 'CODE_EXPIRED']);
    }
    const [row] = await sql`select count(*)::int as n from identity.code_checks where phone_e164 = ${phone}`;
    expect(row?.n).toBe(0);
    await start(phone, C);
    expect((await verify(phone, '000001', { ip: C })).json.error).toMatchObject({ code: 'CODE_INVALID', triesLeft: 2 });
    expect((await verify(phone, CODE, { ip: C })).status).toBe(200);
  });

  it("strangers who spend a code's tries from two networks do not stop the owner's fresh code", async () => {
    const phone = `+9196${run}`;
    await start(phone, D);
    for (let i = 0; i < 3; i++) await verify(phone, '000001', { ip: D });
    for (let i = 0; i < 2; i++) await verify(phone, '000001', { ip: E });
    expect((await verify(phone, CODE, { ip: C })).json.error.code).toBe('RATE_LIMITED'); // the phone's 5 are spent
    await start(phone, C); // the owner asks for a new code: phone-wide tries count from it
    expect((await verify(phone, CODE, { ip: C })).status).toBe(200);
  });

  it('a check that cannot get its lock in time is RATE_LIMITED (429), not a 500', async () => {
    const phone = `+9197${run}`;
    await start(phone, C);
    const holder = postgres(url!, { max: 1, onnotice: () => undefined });
    try {
      await holder`select pg_advisory_lock(1003, hashtext(${phone}))`;
      const r = await verify(phone, CODE, { ip: C });
      expect([r.status, r.json.error.code]).toEqual([429, 'RATE_LIMITED']);
      expect(r.json.error.retryAfterSeconds).toBeUndefined();
    } finally {
      await holder.end();
    }
    expect((await verify(phone, CODE, { ip: C })).status).toBe(200);
  }, 15_000);
});

describe('the code log is kept 30 days', () => {
  it('purges sends and checks older than 30 days and keeps recent ones', async () => {
    const p = `+9191${run}`;
    await sql`insert into identity.code_sends (phone_e164, ip, channel, created_at) values (${p}, ${C}, 'sms', now() - interval '31 days'), (${p}, ${C}, 'sms', now() - interval '29 days')`;
    await sql`insert into identity.code_checks (phone_e164, ip, created_at) values (${p}, ${C}, now() - interval '31 days'), (${p}, ${C}, now())`;
    expect(await app.get(SignInService).purgeCodeLog(new Date())).toBeGreaterThanOrEqual(2);
    const [s] = await sql`select count(*)::int as n from identity.code_sends where phone_e164 = ${p}`;
    const [c] = await sql`select count(*)::int as n from identity.code_checks where phone_e164 = ${p}`;
    expect([s?.n, c?.n]).toEqual([1, 1]);
    await sql`delete from identity.code_checks where ip = ${C}`;
  });
});

describe('the web session lives in an httpOnly cookie', () => {
  const phone = `+9192${run}`;
  let cookie = '';

  it('CORS allows credentials for the listed origin only', async () => {
    const pre = (origin: string) =>
      app.getHttpAdapter().getInstance().inject({
        method: 'OPTIONS',
        url: '/v1/auth/refresh',
        headers: { origin, 'access-control-request-method': 'POST', 'access-control-request-headers': 'content-type,x-skillrx-client' },
      });
    const ok = await pre(WEB);
    expect(ok.headers['access-control-allow-origin']).toBe(WEB);
    expect(ok.headers['access-control-allow-credentials']).toBe('true');
    expect((await pre('https://evil.test')).headers['access-control-allow-origin']).toBeUndefined();
  });

  it('a web verify sets the cookie (HttpOnly, Secure, SameSite=None, Path=/v1/auth, no Domain)', async () => {
    await start(phone, B);
    const r = await verify(phone, CODE, { ip: B, web: true });
    expect(r.status).toBe(200);
    expect(r.cookie).toMatch(/^skillrx_refresh=[\w-]{20,}; Max-Age=2592000; Path=\/v1\/auth; HttpOnly; Secure; SameSite=None$/);
    // Verify returns the token once more, so the app can learn whether the browser kept the cookie.
    expect(r.json.refreshToken).toBe(jar(r.cookie).split('=')[1]);
    cookie = jar(r.cookie);
  });

  it('refresh by the cookie rotates it and keeps the token out of the body', async () => {
    const r = await call('/v1/auth/refresh', {}, { web: true, cookie, ip: B });
    expect(r.status).toBe(200);
    expect(r.json.refreshToken).toBeUndefined();
    expect(r.json.accessToken).toBeTruthy();
    expect(jar(r.cookie)).not.toBe(cookie);
    cookie = jar(r.cookie);
  });

  it('refuses the cookie without the web header, or from an origin not listed', async () => {
    const noHeader = await call('/v1/auth/refresh', {}, { cookie, origin: WEB });
    expect([noHeader.status, noHeader.json.error.code]).toEqual([403, 'FORBIDDEN']);
    const evil = await call('/v1/auth/refresh', {}, { web: true, origin: 'https://evil.test', cookie });
    expect([evil.status, evil.json.error.code]).toEqual([403, 'FORBIDDEN']);
    const noCookie = await call('/v1/auth/refresh', {}, { web: true });
    expect(noCookie.status).toBe(401);
    // None of these spent the cookie.
    expect((await call('/v1/auth/refresh', {}, { web: true, cookie })).status).toBe(200);
  });

  it('sign-out by the cookie revokes the session and clears the cookie', async () => {
    const live = jar((await call('/v1/auth/refresh', {}, { web: true, cookie })).cookie);
    const out = await call('/v1/auth/sign-out', {}, { web: true, cookie: live });
    expect(out.json).toEqual({ ok: true });
    expect(out.cookie).toMatch(/^skillrx_refresh=; Max-Age=0; Path=\/v1\/auth;/);
    const after = await call('/v1/auth/refresh', {}, { web: true, cookie: live });
    expect(after.status).toBe(401);
    expect(after.cookie).toMatch(/Max-Age=0/);
  });

  it('a native app (no header) keeps the body token flow and gets no cookie', async () => {
    await start(phone, B);
    const v = await verify(phone, CODE, { ip: B });
    expect(v.cookie).toBeNull();
    const r = await call('/v1/auth/refresh', { refreshToken: v.json.refreshToken }, { ip: B });
    expect(r.status).toBe(200);
    expect(r.cookie).toBeNull();
    expect(r.json.refreshToken).toBeTruthy();
    expect((await call('/v1/auth/sign-out', { refreshToken: r.json.refreshToken }, { ip: B })).json).toEqual({ ok: true });
  });
});

describe("the website's sign-in hint (SESSION_HINT_DOMAIN)", () => {
  const phone = `+9193${run}`;
  let plain: NestFastifyApplication;
  const all = (r: { headers: Record<string, unknown> }) => [r.headers['set-cookie']].flat().filter(Boolean) as string[];
  const hint = (r: { headers: Record<string, unknown> }) => all(r).find((c) => c.startsWith('skillrx_session_hint=')) ?? null;
  beforeAll(async () => {
    plain = app;
    app = await buildTestApp({ DATABASE_URL: url, CORS_ORIGINS: WEB, SESSION_HINT_DOMAIN: 'skillrx.app' });
  });
  afterAll(async () => {
    await app.close();
    app = plain;
  });

  it('is set beside the refresh cookie on a web sign-in and refresh, and cleared with it on sign-out', async () => {
    await start(phone, C);
    const v = await verify(phone, CODE, { ip: C, web: true });
    expect(all(v)).toHaveLength(2);
    expect(hint(v)).toBe('skillrx_session_hint=1; Max-Age=2592000; Domain=skillrx.app; Path=/; HttpOnly; Secure; SameSite=Lax');
    const r = await call('/v1/auth/refresh', {}, { web: true, cookie: jar(v.cookie), ip: C });
    expect(hint(r)).toMatch(/^skillrx_session_hint=1;/);
    const out = await call('/v1/auth/sign-out', {}, { web: true, cookie: jar(r.cookie), ip: C });
    expect(hint(out)).toMatch(/^skillrx_session_hint=; Max-Age=0; Domain=skillrx\.app; Path=\//);
  });

  it('is cleared when a web tab comes back with no refresh cookie at all', async () => {
    const r = await call('/v1/auth/refresh', {}, { web: true, ip: C });
    expect(r.status).toBe(401);
    expect(hint(r)).toMatch(/^skillrx_session_hint=; Max-Age=0;/);
  });

  it('is never sent to a native app', async () => {
    await start(phone, D);
    const v = await verify(phone, CODE, { ip: D });
    expect(all(v)).toHaveLength(0);
  });
});
