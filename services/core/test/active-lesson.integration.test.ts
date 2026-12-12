import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { REMOTE_FILES } from '../src/modules/content';
import { mintRunToken } from '../src/modules/content/service/active-run-token';
import { buildTestApp } from '../src/test-app';
import { FROM, FakeRemote, exportOf, testKey } from './fixtures/active-lesson-export';

// Alpha active lessons in the media library (R1-32, ADR-0008 §6): an admin imports a signed export, the library keeps
// it, and a run link serves its files in a sandbox. Real disposable Postgres; the in-memory bucket of APP_ENV=local; the
// export's host is a fake (the files a real content side would serve).
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

const run = String(Date.now()).slice(-8);
const adminPhone = `+9195${run}`;
const doctorPhone = `+9196${run}`;
const SECRET = 'integration-run-secret-0123456789-abcdefgh';
const source = { origin: 'partner', title: 'Infective endocarditis, active lesson', licence: 'agreement', agreement: 'SOLVICO-2026', credit: 'Lesson: Solvico', retrievedAt: '2026-12-12' };
const key = testKey();
const ex = exportOf(key, { seed: run });
const remote = new FakeRemote();
remote.urls = ex.urls;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';

const inject = (method: 'GET' | 'POST' | 'PUT', path: string, payload?: unknown, headers: Record<string, string> = {}) =>
  app.getHttpAdapter().getInstance().inject({ method, url: path, payload: payload as object | undefined, headers });
const call = async (method: 'GET' | 'POST' | 'PUT', path: string, payload?: unknown, token = admin) => {
  const res = await inject(method, path, payload, token ? { authorization: `Bearer ${token}` } : {});
  return { status: res.statusCode, json: (res.headers['content-type']?.includes('json') ? res.json() : {}) as Json };
};
const signIn = async (phone: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: '000000', termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp(
    {
      DATABASE_URL: url,
      ADMIN_PHONES: [adminPhone],
      CORS_ORIGINS: 'https://skillrx.app',
      PUBLIC_API_URL: 'https://core.skillrx.app',
      ACTIVE_LESSON_PUBLISHER_KEYS: key.env,
      ACTIVE_LESSON_RUN_SECRET: SECRET,
      ACTIVE_LESSON_SOURCE_HOSTS: ['lessons.example.org'],
    },
    [{ token: REMOTE_FILES, value: remote }],
  );
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('an admin imports a signed active lesson and a run serves it in a sandbox', () => {
  const id = `ie-lesson-${run}`;
  let pin = '';

  it('imports it once, and a retry answers the same entry', async () => {
    const a = await call('PUT', `/v1/admin/media/lessons/${id}`, { from: FROM, source });
    expect(a.status).toBe(200);
    expect(a.json).toMatchObject({ id, kind: 'active-lesson', status: 'ready', provider: null, providerRef: ex.contentHash, title: 'Infective endocarditis', durationSec: 360 });
    pin = a.json.sha256 as string;
    expect((await call('PUT', `/v1/admin/media/lessons/${id}`, { from: FROM, source })).json.sha256).toBe(pin);
    const [row] = await sql`select kind, provider, provider_ref, duration_sec from content.media where id = ${id}`;
    expect(row).toMatchObject({ kind: 'active-lesson', provider: null, provider_ref: ex.contentHash, duration_sec: 360 });
    expect((await call('GET', '/v1/admin/media')).json.media.some((m: Json) => m.id === id)).toBe(true);
  });

  it('refuses a doctor, an http source and a YouTube licence', async () => {
    expect((await call('PUT', `/v1/admin/media/lessons/x-${run}`, { from: FROM, source }, doctor)).status).toBe(403);
    expect((await call('PUT', `/v1/admin/media/lessons/x-${run}`, { from: 'http://lessons.example.org/ie-01/', source })).status).toBe(400);
    expect((await call('PUT', `/v1/admin/media/lessons/x-${run}`, { from: FROM, source: { ...source, licence: 'youtube-embed' } })).status).toBe(400);
  });

  it('keeps the database rule: a lesson row names its package hash', async () => {
    await expect(sql`update content.media set provider_ref = 'not-a-hash' where id = ${id}`).rejects.toThrow(/media_lesson_ck/);
  });

  it('opens no run for a lesson that no live note pins', async () => {
    expect((await call('POST', `/v1/topics/no-such-topic-${run}/lessons/${id}/run`, undefined, doctor)).status).toBe(404);
    expect((await call('POST', `/v1/topics/no-such-topic-${run}/lessons/${id}/run`, undefined, '')).status).toBe(401);
  });

  it('serves the run\'s files with the sandbox headers, ranges, and nothing for a bad token', async () => {
    const nowSec = Math.floor(Date.now() / 1000);
    const token = mintRunToken({ mediaId: id, pin, contentHash: ex.contentHash, exp: nowSec + 600 }, SECRET, nowSec);
    const page = await inject('GET', `/v1/active/r/${token}/index.html`, undefined, { origin: 'null' });
    expect(page.statusCode).toBe(200);
    expect(page.headers['content-type']).toBe('text/html; charset=utf-8');
    expect(page.body).toContain('<script src="lesson.js">');
    const csp = String(page.headers['content-security-policy']);
    expect(csp).toContain(`script-src https://core.skillrx.app/v1/active/r/${token}/`);
    expect(csp).toContain('frame-ancestors https://skillrx.app');
    expect(page.headers['access-control-allow-origin']).toBe('*');
    expect(page.headers['access-control-allow-credentials']).toBeUndefined();
    expect(page.headers['set-cookie']).toBeUndefined();

    const sound = await inject('GET', `/v1/active/r/${token}/audio/l1.mp3`, undefined, { range: 'bytes=0-9' });
    expect(sound.statusCode).toBe(206);
    expect(sound.headers['content-range']).toMatch(/^bytes 0-9\/\d+$/);
    expect(sound.rawPayload.length).toBe(10);

    const bad = await inject('GET', `/v1/active/r/${token.slice(0, -2)}AA/index.html`);
    expect(bad.statusCode).toBe(404);
    expect(bad.headers['content-security-policy']).toBe("default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'");
    expect((await inject('GET', `/v1/active/r/${token}/tutor.json`)).statusCode).toBe(404);
    expect((await inject('GET', `/v1/active/r/${token}`)).statusCode).toBe(404);
  });
});
