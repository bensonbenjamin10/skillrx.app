import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Videos in the media library (R1-30): an admin pins a YouTube video with our transcript; a signed-in doctor gets a
// play grant for a range and reads the transcript. Real disposable Postgres; the in-memory bucket of APP_ENV=local.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const run = String(Date.now()).slice(-8);
const adminPhone = `+9193${run}`;
const doctorPhone = `+9194${run}`;
const source = { origin: 'youtube', title: 'MR murmur', licence: 'youtube-embed', credit: 'Video: Heart Sounds on YouTube', from: 'https://www.youtube.com/watch?v=abcdefghijk', retrievedAt: '2026-12-12' };
const transcript = `A pansystolic murmur heard best at the apex, radiating to the axilla (run ${run}).`;
const body = { provider: 'youtube', ref: 'abcdefghijk', title: 'MR murmur', durationSec: 258, transcript, captions: true, source };

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';

const call = async (method: Method, path: string, payload?: unknown, token = admin) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: payload as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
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
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('an admin pins a YouTube video and a doctor plays a range of it', () => {
  const id = `mr-murmur-${run}`;
  it('imports it once, and a retry answers the same entry', async () => {
    const a = await call('PUT', `/v1/admin/media/videos/${id}`, body);
    expect(a.status).toBe(200);
    expect(a.json).toMatchObject({ id, kind: 'video', status: 'ready', provider: 'youtube', providerRef: 'abcdefghijk', durationSec: 258 });
    expect((await call('PUT', `/v1/admin/media/videos/${id}`, body)).json.sha256).toBe(a.json.sha256);
    const [row] = await sql`select kind, provider, provider_ref, duration_sec from content.media where id = ${id}`;
    expect(row).toMatchObject({ kind: 'video', provider: 'youtube', provider_ref: 'abcdefghijk', duration_sec: 258 });
    const [audit] = await sql`select action from content.audit where target = ${`media:${id}`}`;
    expect(audit?.action).toBe('media.import');
  });
  it('refuses a doctor, a bad id, a YouTube video without youtube-embed, and no captions', async () => {
    expect((await call('PUT', `/v1/admin/media/videos/x-${run}`, body, doctor)).status).toBe(403);
    expect((await call('PUT', `/v1/admin/media/videos/x-${run}`, { ...body, ref: 'short' })).status).toBe(400);
    expect((await call('PUT', `/v1/admin/media/videos/x-${run}`, { ...body, source: { ...source, licence: 'cc-by-4.0' } })).status).toBe(400);
    expect((await call('PUT', `/v1/admin/media/videos/x-${run}`, { ...body, captions: false })).status).toBe(400);
  });
  it('answers Stream and Vimeo as not set up yet', async () => {
    const own = { origin: 'own', title: 'LP', licence: 'own', credit: 'SkillRx', retrievedAt: '2026-12-12' };
    const r = await call('PUT', `/v1/admin/media/videos/lp-${run}`, { ...body, provider: 'vimeo', ref: '123456789', source: own });
    expect(r.status).toBe(503);
    expect(r.json.error.code).toBe('DEPENDENCY_UNAVAILABLE');
  });
  it('grants a signed-in doctor a range on youtube-nocookie, and the transcript', async () => {
    const g = await call('POST', `/v1/media/videos/${id}/play`, { start: 42, end: 90 }, doctor);
    expect(g.status).toBe(200);
    expect(g.json).toMatchObject({ id, provider: 'youtube', start: 42, end: 90, credit: source.credit, play: { kind: 'youtube', videoId: 'abcdefghijk' } });
    expect(g.json.play.embedUrl).toContain('https://www.youtube-nocookie.com/embed/abcdefghijk?');
    expect((await call('POST', `/v1/media/videos/${id}/play`, undefined, doctor)).json.start).toBeNull();
    expect((await call('GET', `/v1/media/videos/${id}/transcript`, undefined, doctor)).json.text).toBe(transcript);
  });
  it('refuses a signed-out caller, a start past the end and an unknown video', async () => {
    expect((await call('POST', `/v1/media/videos/${id}/play`, {}, '')).status).toBe(401);
    expect((await call('GET', `/v1/media/videos/${id}/transcript`, undefined, '')).status).toBe(401);
    expect((await call('POST', `/v1/media/videos/${id}/play`, { start: 300 }, doctor)).status).toBe(400);
    expect((await call('POST', `/v1/media/videos/nope-${run}/play`, {}, doctor)).status).toBe(404);
  });
});
