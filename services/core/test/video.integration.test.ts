import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Videos in the media library (R1-30) and in a note (R1-31): an admin pins a YouTube video with our transcript and signs
// off a note that plays it; a signed-in doctor gets a play grant for a range and reads the transcript. Real disposable Postgres; the in-memory bucket of APP_ENV=local.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const run = String(Date.now()).slice(-8);
const adminPhone = `+9193${run}`;
const doctorPhone = `+9194${run}`;
const source = { origin: 'youtube', title: 'MR murmur', licence: 'youtube-embed', credit: 'Video: Heart Sounds on YouTube', from: 'https://www.youtube.com/watch?v=abcdefghijk', retrievedAt: '2026-12-12' };
const transcript = `A pansystolic murmur heard best at the apex, radiating to the axilla (run ${run}).`;
const book = `video-book-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const A = '/v1/admin/content';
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
  await call('PATCH', '/v1/me', { displayName: 'Video Admin' });
  await call('PUT', `${A}/books/${book}`, { title: 'Video Book', edition: '1e', shortLabel: 'VB1', specialtyId: 'general-medicine' });
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Video chapter', pages: { from: 1, to: 50 } });
});
afterAll(async () => {
  // This run's topics leave the map, so a later suite's taster and path plan over their own.
  if (sql)
    await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.slug = ${book})`.catch(() => undefined);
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
  /** A note with the video after its first text block, a play link to 0:42–1:30 in that text, as `pin` pins it. */
  const note = (slug: string, pin: Json, durationSec = 258): Json => {
    const d = structuredClone(fixture);
    d.topic.slug = slug;
    d.topic.book = book;
    const at = d.blocks.findIndex((b: Json) => b.type === 'text');
    d.blocks[at].content = [{ text: 'Listen for it at the apex. ' }, { text: 'Play 0:42–1:30', play: { block: 'b-murmur', from: 42, to: 90 } }];
    d.blocks.splice(at + 1, 0, { type: 'video', id: 'b-murmur', title: 'MR murmur', video: pin, durationSec, chapters: [{ id: 'c-apex', from: 0, to: 42, title: 'At the apex' }], source });
    return d;
  };
  const signOff = async (d: Json) => {
    const imported = await call('POST', `${A}/import`, d);
    expect(imported.status).toBe(200);
    return call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Watched it.' });
  };

  it('sign-off refuses a note whose video is not the one in the library, or not as long', async () => {
    const sha256 = (await call('PUT', `/v1/admin/media/videos/${id}`, body)).json.sha256 as string;
    const held = await call('POST', '/v1/admin/media/held', { sha256: [sha256] });
    expect(held.json.videos).toEqual([expect.objectContaining({ id, sha256, status: 'ready', durationSec: 258, licence: 'youtube-embed' })]);
    for (const [slug, pin, len, why] of [
      [`video-gone-${run}`, { id, sha256: 'f'.repeat(64) }, 258, /not in the media library/],
      [`video-long-${run}`, { id, sha256 }, 300, /runs 300 s; the library measured 258 s/],
    ] as const) {
      const p = await signOff(note(slug, pin, len));
      expect(p.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [expect.objectContaining({ message: expect.stringMatching(why) })] });
    }
  });

  it('a live note that pins the video plays it and shows its transcript; any other note does not', async () => {
    const sha256 = (await call('PUT', `/v1/admin/media/videos/${id}`, body)).json.sha256 as string;
    const slug = `video-note-${run}`;
    expect((await signOff(note(slug, { id, sha256 }))).status).toBe(200);
    const grant = await call('POST', `/v1/topics/${slug}/videos/${id}/play`, { start: 42, end: 90 }, doctor);
    expect(grant.status).toBe(200);
    expect(grant.json).toMatchObject({ id, provider: 'youtube', durationSec: 258, start: 42, end: 90, play: { kind: 'youtube', videoId: 'abcdefghijk' } });
    expect(grant.json.play.embedUrl).toMatch(/^https:\/\/www\.youtube-nocookie\.com\/embed\/abcdefghijk\?.*start=42.*end=90/);
    const poster = await call('GET', `/v1/topics/${slug}/videos/${id}/poster`, undefined, doctor);
    expect([poster.status, poster.json.poster]).toEqual([200, 'https://i.ytimg.com/vi/abcdefghijk/hqdefault.jpg']);
    const t = await call('GET', `/v1/topics/${slug}/videos/${id}/transcript`, undefined, doctor);
    expect([t.status, t.json.text]).toEqual([200, transcript]);
    const other = `no-such-topic-${run}`;
    expect((await call('POST', `/v1/topics/${other}/videos/${id}/play`, {}, doctor)).status).toBe(404);
    expect((await call('GET', `/v1/topics/${other}/videos/${id}/transcript`, undefined, doctor)).status).toBe(404);
    expect((await call('GET', `/v1/topics/${other}/videos/${id}/poster`, undefined, doctor)).status).toBe(404);
  });
  it('refuses a signed-out caller and a range that ends before it starts', async () => {
    expect((await call('POST', `/v1/topics/x/videos/${id}/play`, {}, '')).status).toBe(401);
    expect((await call('GET', `/v1/topics/x/videos/${id}/transcript`, undefined, '')).status).toBe(401);
    expect((await call('POST', `/v1/topics/x/videos/${id}/play`, { start: 90, end: 42 }, doctor)).status).toBe(400);
  });
});

describe('a part of a YouTube lecture (R1-105): imported as its own entry, signed off with where it sits, played inside it', () => {
  const lecture = `lecture-${run}`;
  const id = `mr-part-${run}`;
  const part = { provider: 'youtube', title: 'MR murmur, the part', durationSec: 68, transcript: `The murmur at the apex, from the lecture (run ${run}).`, captions: true, source, part: { of: lecture, from: 760, to: 828 } };
  const where = { from: 760, to: 828, sourceSec: 2880 };
  const partNote = (slug: string, pin: Json, extra: Json = {}): Json => {
    const d = structuredClone(fixture);
    d.topic.slug = slug;
    d.topic.book = book;
    const at = d.blocks.findIndex((b: Json) => b.type === 'text');
    d.blocks[at].content = [{ text: 'Listen for it. ' }, { text: 'Play 0:12–0:40', play: { block: 'b-part', from: 12, to: 40 } }];
    d.blocks.splice(at + 1, 0, { type: 'video', id: 'b-part', title: 'MR murmur, the part', video: pin, durationSec: 68, source, ...extra });
    return d;
  };
  const signOff = async (d: Json) => {
    const imported = await call('POST', `${A}/import`, d);
    expect(imported.status).toBe(200);
    return call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Watched the part.' });
  };
  let pin: Json = {};

  it('imports the part under its own id, on the lecture id, with where it sits; a retry is the same entry', async () => {
    expect((await call('PUT', `/v1/admin/media/videos/${lecture}`, { ...body, durationSec: 2880, transcript: `The whole lecture (run ${run}).` })).status).toBe(200);
    const a = await call('PUT', `/v1/admin/media/videos/${id}`, part);
    expect(a.status).toBe(200);
    expect(a.json).toMatchObject({ id, status: 'ready', provider: 'youtube', providerRef: 'abcdefghijk', durationSec: 68, part: { of: lecture, ...where } });
    expect((await call('PUT', `/v1/admin/media/videos/${id}`, part)).json.sha256).toBe(a.json.sha256);
    const [row] = await sql`select part_of, part_from, part_to, source_duration_sec from content.media where id = ${id}`;
    expect(row).toEqual({ part_of: lecture, part_from: 760, part_to: 828, source_duration_sec: 2880 });
    expect((await call('PUT', `/v1/admin/media/videos/x-${run}`, { ...part, durationSec: 70 })).status).toBe(400);
    pin = { id, sha256: a.json.sha256 };
  });

  it('sign-off wants the part as held, and no chapters on a YouTube part', async () => {
    for (const [slug, extra, why] of [
      [`part-none-${run}`, {}, /is a part of a lecture; add "part"/],
      [`part-wrong-${run}`, { part: { ...where, to: 829 } }, /the library holds .* from 760 s to 828 s of 2880 s/],
      [`part-chapters-${run}`, { part: where, chapters: [{ id: 'c1', from: 0, to: 30, title: 'Apex' }] }, /leave its chapters out/],
    ] as const) {
      const p = await signOff(partNote(slug, pin, extra));
      expect(p.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [expect.objectContaining({ message: expect.stringMatching(why) })] });
    }
  });

  it('a live note plays the part inside the lecture to an app that knows parts, and refuses one that does not', async () => {
    const slug = `part-note-${run}`;
    expect((await signOff(partNote(slug, pin, { part: where }))).status).toBe(200);
    const old = await call('POST', `/v1/topics/${slug}/videos/${id}/play`, {}, doctor);
    expect([old.status, old.json.error?.code]).toEqual([409, 'VIDEO_NEEDS_UPDATE']);
    expect((await call('GET', `/v1/topics/${slug}/videos/${id}/poster`, undefined, doctor)).status).toBe(409);
    const g = await call('POST', `/v1/topics/${slug}/videos/${id}/play`, { start: 12, end: 40, parts: true }, doctor);
    expect(g.status).toBe(200);
    expect(g.json).toMatchObject({ durationSec: 68, start: 12, end: 40, part: where, play: { kind: 'youtube', videoId: 'abcdefghijk' } });
    const q = new URL(g.json.play.embedUrl).searchParams;
    expect([q.get('start'), q.get('end')]).toEqual(['772', '800']);
    const poster = await call('GET', `/v1/topics/${slug}/videos/${id}/poster?parts=1`, undefined, doctor);
    expect([poster.status, poster.json.part]).toEqual([200, where]);
    const t = await call('GET', `/v1/topics/${slug}/videos/${id}/transcript`, undefined, doctor);
    expect(t.json.text).toBe(part.transcript);
  });
});
