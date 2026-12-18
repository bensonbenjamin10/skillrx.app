import { randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// The media library, part 2a (R1-28): an admin imports a picture, the API serves its sizes, sign-off checks the pin.
// Real disposable Postgres (CLAUDE.md §5); the bucket is the in-memory one APP_ENV=local gets. No URL is a red run.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const CODE = '000000';
const run = String(Date.now()).slice(-8);
const adminPhone = `+9195${run}`;
const doctorPhone = `+9196${run}`;
const book = `media-book-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const source = { origin: 'open-licence', title: 'Janeway lesions', licence: 'cc-by-4.0', credit: 'A. Author, CC BY 4.0', retrievedAt: '2026-12-12' };

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';

const call = async (method: Method, path: string, body?: unknown, token = admin) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: (res.headers['content-type']?.includes('json') ? res.json() : {}) as Json, raw: res.rawPayload, headers: res.headers };
};
const signIn = async (phone: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const png = async (width: number, height: number, r: number) => (await sharp({ create: { width, height, channels: 3, background: { r, g: 90, b: 90 } } }).png().toBuffer()).toString('base64');

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  await call('PATCH', '/v1/me', { displayName: 'Media Admin' });
  await call('PUT', `/v1/admin/content/books/${book}`, { title: 'Media Book', edition: '1e', shortLabel: 'MB1', specialtyId: 'general-medicine' });
  await call('PUT', `/v1/admin/content/books/${book}/chapters/1`, { title: 'Media chapter', pages: { from: 1, to: 50 } });
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('an admin imports a picture and the reader can load its sizes', () => {
  const id = `ie-janeway-${run}`;
  let entry: Json;

  it('imports under our id, records it ready with an audit row, and lists it', async () => {
    const r = await call('PUT', `/v1/admin/media/images/${id}`, { data: await png(1600, 1200, Number(run) % 250), source });
    expect(r.status).toBe(200);
    entry = r.json;
    expect(entry).toMatchObject({ id, kind: 'image', status: 'ready', width: 1600, height: 1200, contentType: 'image/png', provenance: { licence: 'cc-by-4.0' } });
    expect(entry.variants.map((v: Json) => v.width)).toEqual([640, 1280, 1600]);
    expect((await call('GET', `/v1/admin/media/${id}`)).json.sha256).toBe(entry.sha256);
    expect((await call('GET', '/v1/admin/media')).json.media.some((m: Json) => m.id === id)).toBe(true);
    const [a] = await sql<{ action: string }[]>`select action from content.audit where target = ${'media:' + id}`;
    expect(a!.action).toBe('media.import');
  });

  it('serves each size to a signed-in doctor with a picture pass, private and immutable; unknown sizes and hashes are 404', async () => {
    const issued = await call('GET', '/v1/media/pass', undefined, doctor);
    expect(issued.status).toBe(200);
    const pass = issued.json.pass as string;
    expect(new Date(issued.json.expiresAt as string).getTime()).toBeGreaterThan(Date.now() + 23 * 3600_000);
    expect((await call('GET', '/v1/media/pass', undefined, '')).status).toBe(401);
    const at = (path: string, p: string) => call('GET', `${path}?p=${encodeURIComponent(p)}`, undefined, '');
    const r = await at(`/media/${entry.sha256}/640.webp`, pass);
    expect(r.status).toBe(200);
    expect(r.headers['content-type']).toBe('image/webp');
    expect(r.headers['cache-control']).toBe('private, max-age=31536000, immutable');
    expect(await sharp(r.raw).metadata()).toMatchObject({ format: 'webp', width: 640, height: 480 });
    expect((await at(`/media/${entry.sha256}/1920.webp`, pass)).status).toBe(404);
    expect((await at(`/media/${'f'.repeat(64)}/640.webp`, pass)).status).toBe(404);
    expect((await at(`/media/${entry.sha256}/original`, pass)).status).toBe(404);
  });

  it('refuses a picture without a good pass, before saying whether it exists', async () => {
    const path = `/media/${entry.sha256}/640.webp`;
    expect((await call('GET', path, undefined, '')).status).toBe(401);
    expect((await call('GET', `${path}?p=nonsense`, undefined, '')).status).toBe(401);
    expect((await call('GET', `${path}?p=${encodeURIComponent(doctor)}`, undefined, '')).status).toBe(401);
    expect((await call('GET', path, undefined, doctor)).status).toBe(401);
    expect((await call('GET', `/media/${'f'.repeat(64)}/640.webp?p=x`, undefined, '')).status).toBe(401);
  });

  it('the same file again is a retry; another file under the id, or the file under a new id, is CONFLICT', async () => {
    const same = await call('PUT', `/v1/admin/media/images/${id}`, { data: await png(1600, 1200, Number(run) % 250), source });
    expect(same.json.sha256).toBe(entry.sha256);
    const other = await call('PUT', `/v1/admin/media/images/${id}`, { data: await png(1600, 1200, (Number(run) + 1) % 250), source });
    expect([other.status, other.json.error.code]).toEqual([409, 'CONFLICT']);
    const dup = await call('PUT', `/v1/admin/media/images/${id}-again`, { data: await png(1600, 1200, Number(run) % 250), source });
    expect(dup.json.error).toMatchObject({ code: 'CONFLICT', message: expect.stringContaining(id) });
  });

  it('takes a picture of several megabytes (past the 1 MiB default body limit)', async () => {
    const noise = (await sharp(randomBytes(1100 * 1100 * 3), { raw: { width: 1100, height: 1100, channels: 3 } }).png().toBuffer()).toString('base64');
    expect(noise.length).toBeGreaterThan(3 * 1024 * 1024);
    expect((await call('PUT', `/v1/admin/media/images/noise-${run}`, { data: noise, source })).status).toBe(200);
  });

  it('a doctor cannot import or list; a url on our own network is refused before any fetch', async () => {
    expect((await call('GET', '/v1/admin/media', undefined, doctor)).status).toBe(403);
    expect((await call('PUT', `/v1/admin/media/images/x-${run}`, { data: await png(800, 800, 1), source }, doctor)).status).toBe(403);
    for (const url of ['https://core.railway.internal/a.png', 'https://localhost/a.png', 'https://127.0.0.1/a.png', 'https://example.com:8443/a.png']) {
      const r = await call('PUT', `/v1/admin/media/images/x-${run}`, { url, source });
      expect(r.json.error, url).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'url' }] });
    }
  });

  it('says which pinned files it holds, with the size and credit they were imported with', async () => {
    const r = await call('POST', '/v1/admin/media/held', { sha256: [entry.sha256, 'd'.repeat(64)] });
    expect(r.status).toBe(200);
    expect(r.json.held).toEqual([{ sha256: entry.sha256, width: 1600, height: 1200, licence: 'cc-by-4.0', credit: source.credit, tabletBytes: entry.variants[1].bytes }]);
    expect((await call('POST', '/v1/admin/media/held', { sha256: [] }, doctor)).status).toBe(403);
  });

  it('a note pinning a held picture, credited as imported, is signed off and a doctor reads the picture block', async () => {
    const slug = `held-${run}`;
    const d = structuredClone(fixture);
    d.topic.slug = slug;
    d.topic.book = book;
    d.blocks.splice(8, 0, { type: 'image', id: 'b-photo', kind: 'photo', asset: { sha256: entry.sha256, width: 1600, height: 1200 }, alt: 'Janeway lesions on a sole', source });
    const imported = await call('POST', '/v1/admin/content/import', d);
    const p = await call('POST', `/v1/admin/content/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Read it.' });
    expect(p.status, JSON.stringify(p.json)).toBe(200);
    const read = await call('GET', `/v1/topics/${slug}`, undefined, doctor);
    expect(read.json.blocks[8]).toMatchObject({ type: 'image', asset: { sha256: entry.sha256, width: 1600, height: 1200 }, source: { credit: source.credit } });
    await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug = ${slug}`;
  });

  it('sign-off checks the pin against the library, refusing a picture it does not hold or credits differently', async () => {
    const image = (asset: Json) => ({ type: 'image', id: 'b-photo', kind: 'photo', asset, alt: 'Janeway lesions on a sole', source });
    for (const [slug, asset, why] of [
      [`wrong-size-${run}`, { sha256: entry.sha256, width: 800, height: 600 }, /holds it at 1600×1200/],
      [`missing-${run}`, { sha256: 'e'.repeat(64), width: 1600, height: 1200 }, /not in the media library/],
      [`credit-${run}`, { sha256: entry.sha256, width: 1600, height: 1200 }, /credit it was imported with/],
    ] as const) {
      const d = structuredClone(fixture);
      d.topic.slug = slug;
      d.topic.book = book;
      d.blocks.splice(8, 0, slug.startsWith('credit-') ? { ...image(asset), source: { ...source, credit: 'Not the credit' } } : image(asset));
      const imported = await call('POST', '/v1/admin/content/import', d);
      expect(imported.status).toBe(200);
      const p = await call('POST', `/v1/admin/content/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Read it.' });
      expect(p.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: expect.arrayContaining([{ path: 'blocks.8', message: expect.stringMatching(why) }]) });
    }
  });

  it('a doctor runs an active lesson: the run is saved, comes back with the note, and names only the lesson\'s steps (ADR-0012)', async () => {
    const slug = `lesson-${run}`;
    const d = structuredClone(fixture);
    d.topic.slug = slug;
    d.topic.book = book;
    const lesson = {
      type: 'active-lesson', id: 'b-lesson', title: 'Sort the shapes', minutes: 4, reason: 'Doing the sort teaches the rule.', intro: 'Sort one case.',
      fallback: 'Round things are circles.',
      steps: [
        { kind: 'reveal', id: 'st-one', prompt: 'How many sides has a hexagon?', why: 'Hex is six.', answer: 'Six.' },
        { kind: 'pick', id: 'st-two', prompt: 'Three sides?', why: 'Tri is three.', options: [{ id: 'op-tri', text: 'Triangle', right: true }, { id: 'op-sq', text: 'Square', why: 'Four sides.' }] },
      ],
    };
    d.blocks.splice(11, 0, lesson);
    const imported = await call('POST', '/v1/admin/content/import', d);
    expect(imported.status, JSON.stringify(imported.json)).toBe(200);
    const p = await call('POST', `/v1/admin/content/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Read it.' });
    expect(p.status, JSON.stringify(p.json)).toBe(200);
    const read = await call('GET', `/v1/topics/${slug}`, undefined, doctor);
    expect(read.json.blocks[11]).toMatchObject({ type: 'active-lesson', steps: [{ id: 'st-one' }, { id: 'st-two' }] });
    expect((await call('GET', `/v1/learning/topics/${slug}/state`, undefined, doctor)).json.lessons).toEqual([]);

    const t0 = new Date(Date.now() - 60_000).toISOString();
    const save = (body: Json, at = new Date().toISOString()) => call('PUT', `/v1/learning/topics/${slug}/lessons/b-lesson`, { at, sentAt: new Date().toISOString(), ...body }, doctor);
    const part = await save({ stepId: 'st-two', outcomes: { 'st-one': 'first-try' }, finished: false });
    expect(part.status, JSON.stringify(part.json)).toBe(200);
    expect(part.json.run).toEqual({ blockId: 'b-lesson', stepId: 'st-two', outcomes: { 'st-one': 'first-try' }, finishedAt: null });
    // A save made a minute ago on another device, arriving late, changes nothing.
    expect((await save({ stepId: 'st-one', outcomes: {}, finished: false }, t0)).json.run.stepId).toBe('st-two');
    const done = await save({ stepId: 'st-two', outcomes: { 'st-one': 'first-try', 'st-two': 'after-hint' }, finished: true });
    expect(done.json.run.finishedAt).not.toBeNull();
    expect((await call('GET', `/v1/learning/topics/${slug}/state`, undefined, doctor)).json.lessons).toEqual([done.json.run]);

    for (const [body, path] of [
      [{ stepId: 'st-nine', outcomes: {}, finished: false }, 'stepId'],
      [{ stepId: 'st-one', outcomes: { 'st-nine': 'shown' }, finished: false }, 'outcomes.st-nine'],
      [{ stepId: 'st-two', outcomes: { 'st-one': 'shown' }, finished: true }, 'outcomes'],
    ] as const) {
      const bad = await save(body);
      expect(bad.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path }] });
    }
    const notLesson = await call('PUT', `/v1/learning/topics/${slug}/lessons/b-summary`, { stepId: 'st-one', outcomes: {}, finished: false, at: t0, sentAt: t0 }, doctor);
    expect(notLesson.json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'blockId' }] });
    expect((await call('PUT', `/v1/learning/topics/${slug}/lessons/b-lesson`, { stepId: 'st-one', outcomes: {}, finished: false, at: t0, sentAt: t0 }, '')).status).toBe(401);

    // A later version that keeps the lesson but reorders its steps: the old run is no place to resume, so it is dropped.
    lesson.steps.reverse();
    const v2 = await call('POST', '/v1/admin/content/import', d);
    expect(v2.status, JSON.stringify(v2.json)).toBe(200);
    const p2 = await call('POST', `/v1/admin/content/topics/${slug}/publish`, { contentHash: v2.json.draft.contentHash, note: 'Steps reordered.' });
    expect(p2.status, JSON.stringify(p2.json)).toBe(200);
    expect((await call('GET', `/v1/learning/topics/${slug}/state`, undefined, doctor)).json.lessons).toEqual([]);
    await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug = ${slug}`;
  });
});
