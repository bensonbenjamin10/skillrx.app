import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
// A fresh number per run, so reruns against the same database start clean.
const phone = `+9198${String(Date.now()).slice(-8)}`;
let app: NestFastifyApplication;
let sql: postgres.Sql;

/** The fields these tests read, from whichever response came back. */
interface Json {
  error: { code: string; message: string };
  doctor: { isNew: boolean };
  accessToken: string;
  refreshToken: string;
  [k: string]: unknown;
}
const call = async (method: 'GET' | 'POST', path: string, body?: unknown, token?: string) => {
  const res = await app.getHttpAdapter().getInstance().inject({
    method,
    url: path,
    payload: body as object | undefined,
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
  return { status: res.statusCode, json: res.json() as Json };
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  // Every injected request comes from 127.0.0.1; clear its send log so reruns stay under the per-IP limit.
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url });
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a doctor signs up with a code, stays signed in, and signs out', () => {
  let refresh = '';
  let access = '';

  it('refuses a malformed phone with the field named', async () => {
    const r = await call('POST', '/v1/auth/start', { phone: '98123' });
    expect(r.status).toBe(400);
    expect(r.json.error.code).toBe('VALIDATION_FAILED');
    expect(r.json.error.message).toMatch(/phone/);
  });

  it('sends a code by WhatsApp', async () => {
    const r = await call('POST', '/v1/auth/start', { phone });
    expect(r.status).toBe(200);
    expect(r.json).toEqual({ channel: 'whatsapp', resendAfterSeconds: 30, alternatives: ['sms'] });
  });

  it('serves the current terms version', async () => {
    expect((await call('GET', '/v1/terms')).json).toEqual({ version: TERMS_VERSION, url: `https://skillrx.app/terms/${TERMS_VERSION}` });
  });

  it('a wrong code says so, and the terms must be the current ones', async () => {
    expect((await call('POST', '/v1/auth/verify', { phone, code: '000001', termsVersion: TERMS_VERSION })).json.error.code).toBe('CODE_INVALID');
    const old = await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: '2020-01-01' });
    expect(old.status).toBe(409);
    expect(old.json.error.code).toBe('TERMS_OUTDATED');
  });

  it('the right code creates the doctor, records the terms, and returns a session', async () => {
    const r = await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION });
    expect(r.status).toBe(200);
    expect(r.json.doctor.isNew).toBe(true);
    access = r.json.accessToken;
    refresh = r.json.refreshToken;
    const [row] = await sql`select terms_version, terms_accepted_at from identity.doctors where phone_e164 = ${phone}`;
    expect(row?.terms_version).toBe(TERMS_VERSION);
    expect(row?.terms_accepted_at).toBeTruthy();
    const [stored] = await sql`select count(*)::int as n from identity.refresh_tokens where token_hash = ${refresh}`;
    expect(stored?.n).toBe(0);
  });

  it('/v1/me needs the access token and returns the doctor', async () => {
    expect((await call('GET', '/v1/me')).status).toBe(401);
    const r = await call('GET', '/v1/me', undefined, access);
    expect(r.json).toMatchObject({ phone, termsVersion: TERMS_VERSION });
  });

  it('a resend soon after an unused WhatsApp code goes by SMS', async () => {
    const other = `+9196${String(Date.now()).slice(-8)}`;
    expect((await call('POST', '/v1/auth/start', { phone: other })).json.channel).toBe('whatsapp');
    expect((await call('POST', '/v1/auth/start', { phone: other })).json).toMatchObject({ channel: 'sms', alternatives: [] });
  });

  it('after a WhatsApp code was used, the next one goes by WhatsApp again; same doctor, not a new one', async () => {
    expect((await call('POST', '/v1/auth/start', { phone })).json.channel).toBe('whatsapp');
    const r = await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION });
    expect(r.json.doctor.isNew).toBe(false);
    const [n] = await sql`select count(*)::int as n from identity.doctors where phone_e164 = ${phone}`;
    expect(n?.n).toBe(1);
  });

  it('refresh rotates; a retry after a lost response gets the same successor, not a sign-out', async () => {
    const r = await call('POST', '/v1/auth/refresh', { refreshToken: refresh });
    expect(r.status).toBe(200);
    expect(r.json.refreshToken).not.toBe(refresh);
    const retry = await call('POST', '/v1/auth/refresh', { refreshToken: refresh });
    expect(retry.status).toBe(200);
    expect(retry.json.refreshToken).toBe(r.json.refreshToken);
    const [n] = await sql`select count(*)::int as n from identity.refresh_tokens t join identity.doctors d on d.id = t.doctor_id
      where d.phone_e164 = ${phone} and t.revoked_at is not null`;
    expect(n?.n).toBe(0);
    refresh = r.json.refreshToken;
  });

  it('two concurrent refreshes with one token both get the same next session', async () => {
    const both = await Promise.all([1, 2].map(() => call('POST', '/v1/auth/refresh', { refreshToken: refresh })));
    expect(both.map((b) => b.status)).toEqual([200, 200]);
    expect(both[0]!.json.refreshToken).toBe(both[1]!.json.refreshToken);
    const spent = refresh;
    refresh = both[0]!.json.refreshToken;
    // Once that successor is itself spent, the old token can no longer be answered: retryable conflict.
    const third = await call('POST', '/v1/auth/refresh', { refreshToken: refresh });
    expect((await call('POST', '/v1/auth/refresh', { refreshToken: spent })).json.error.code).toBe('CONFLICT');
    refresh = third.json.refreshToken;
  });

  it('a spent token replayed after the race window revokes the chain', async () => {
    const next = await call('POST', '/v1/auth/refresh', { refreshToken: refresh });
    // Age the spent token past the 20 s race window, as a thief replaying it later would.
    await sql`update identity.refresh_tokens set rotated_at = now() - interval '1 minute' where rotated_at is not null and revoked_at is null`;
    expect((await call('POST', '/v1/auth/refresh', { refreshToken: refresh })).status).toBe(401);
    expect((await call('POST', '/v1/auth/refresh', { refreshToken: next.json.refreshToken })).status).toBe(401);
  });

  it('sign-out ends the session', async () => {
    await call('POST', '/v1/auth/start', { phone });
    const s = await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION });
    expect((await call('POST', '/v1/auth/sign-out', { refreshToken: s.json.refreshToken })).json).toEqual({ ok: true });
    expect((await call('POST', '/v1/auth/refresh', { refreshToken: s.json.refreshToken })).status).toBe(401);
  });

  it('parallel sends cannot dodge the limit: of ten at once on a fresh number, exactly three go out', async () => {
    const fresh = `+9197${String(Date.now()).slice(-8)}`;
    const all = await Promise.all(Array.from({ length: 10 }, () => call('POST', '/v1/auth/start', { phone: fresh, channel: 'sms' })));
    expect(all.filter((r) => r.status === 200)).toHaveLength(3);
    expect(all.filter((r) => r.status === 429)).toHaveLength(7);
  });
});
