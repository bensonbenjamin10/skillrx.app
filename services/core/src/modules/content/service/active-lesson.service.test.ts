import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { activeCanonicalText } from '@skillrx/contracts';
import { MemoryStore } from '../../../adapters/dev/memory-store.adapter';
import type { Env } from '../../../config/env';
import { lessonFileKey } from '../domain/active-lesson';
import type { MediaRecord } from '../domain/media';
import type { MediaLibrary } from '../repository/media';
import type { LiveTopic, Topics } from '../repository/topics';
import { checkLessonExport, sha256Hex } from './active-lesson-check';
import { parsePublisherKeys } from './active-lesson-keys';
import { ActiveLessonService } from './active-lesson.service';
import { mintRunToken, readRunToken } from './active-run-token';
import { byteRange, frameAncestors, runCsp } from './active-run-headers';
import { FROM, FakeRemote, exportOf, testKey } from '../../../../test/fixtures/active-lesson-export';

const actor = { doctorId: '00000000-0000-4000-8000-000000000001', traceId: 't' };
const source = { origin: 'partner', title: 'Infective endocarditis, active lesson', licence: 'agreement', agreement: 'SOLVICO-2026', credit: 'Lesson: Solvico', retrievedAt: '2026-12-12' } as const;
const SECRET = 'run-secret-run-secret-run-secret-0123456789';

class FakeLibrary implements MediaLibrary {
  rows = new Map<string, MediaRecord>();
  async byId(id: string) { return this.rows.get(id) ?? null; }
  async bySha(sha: string) { return [...this.rows.values()].find((r) => r.sha256 === sha) ?? null; }
  async create(r: Omit<MediaRecord, 'createdAt' | 'updatedAt'>, _a: unknown, now: Date) {
    if (this.rows.has(r.id) || [...this.rows.values()].some((x) => x.sha256 === r.sha256)) return false;
    this.rows.set(r.id, { ...r, createdAt: now, updatedAt: now });
    return true;
  }
  async markReady() {}
  async list() { return [...this.rows.values()]; }
  async heldPictures() { return []; }
  async heldVideos() { return []; }
}

let key: ReturnType<typeof testKey>;
let library: FakeLibrary;
let store: MemoryStore;
let remote: FakeRemote;
let notes: Record<string, Array<{ id: string; sha256: string }>>;
const topics = {
  async live(slug: string): Promise<LiveTopic | null> {
    const pins = notes[slug];
    if (!pins) return null;
    return { slug, version: { signOff: { at: new Date() } }, document: { blocks: pins.map((lesson, i) => ({ type: 'active-lesson', id: `b-l${i}`, lesson })) } } as unknown as LiveTopic;
  },
} as unknown as Topics;
const env = (over: Partial<Env> = {}) =>
  ({ APP_ENV: 'staging', PORT: 3000, CORS_ORIGINS: 'https://skillrx.app', LEARNER_WEB_URL: 'https://skillrx.app', PUBLIC_API_URL: 'https://core.skillrx.app', ACTIVE_LESSON_PUBLISHER_KEYS: key.env, ACTIVE_LESSON_RUN_SECRET: SECRET, ACTIVE_LESSON_SOURCE_HOSTS: ['lessons.example.org'], ...over }) as Env;
const svc = (over: Partial<Env> = {}) => new ActiveLessonService(library, store, remote, topics, env(over));
const body = { from: FROM, source };
const message = async (p: Promise<unknown>) => p.then(() => 'ok', (e: Error & { code?: string }) => `${e.code}: ${e.message}`);

beforeEach(() => {
  key = testKey();
  library = new FakeLibrary();
  store = new MemoryStore();
  remote = new FakeRemote();
  notes = {};
});

describe('importing an active lesson', () => {
  it('copies a signed export into the bucket and pins it by its signed manifest; again is a retry', async () => {
    const ex = exportOf(key);
    remote.urls = ex.urls;
    const m = await svc().importLesson('ie-lesson-01', body, actor);
    expect(m).toMatchObject({ kind: 'active-lesson', status: 'ready', sha256: sha256Hex(activeCanonicalText(ex.manifest)), providerRef: ex.contentHash, title: 'Infective endocarditis', durationSec: 360, provider: null });
    expect(await store.get(lessonFileKey(ex.contentHash, 'lesson.js'))).not.toBeNull();
    expect((await svc().importLesson('ie-lesson-01', body, actor)).sha256).toBe(m.sha256);
    expect(await message(svc().importLesson('ie-lesson-02', body, actor))).toMatch(/^CONFLICT: .*already in the library as "ie-lesson-01"/);
  });

  it('refuses an unsigned export, an unknown key and a manifest changed after signing', async () => {
    const ex = exportOf(key);
    remote.urls = new Map([...ex.urls].filter(([u]) => !u.endsWith('signature.json')));
    expect(await message(svc().importLesson('a', body, actor))).toMatch(/VALIDATION_FAILED: signature.json: the package is not signed/);
    remote.urls = exportOf(testKey('other-key')).urls;
    expect(await message(svc().importLesson('a', body, actor))).toMatch(/a key this server does not trust/);
    remote.urls = exportOf(key, { afterSign: (m) => (m.title = 'Infective endocarditis, edited') }).urls;
    expect(await message(svc().importLesson('a', body, actor))).toMatch(/the signature does not match the manifest/);
    expect(library.rows.size).toBe(0);
  });

  it('refuses a file changed at the source, and keeps no entry', async () => {
    const ex = exportOf(key);
    ex.urls.set(`${FROM}package/lesson.js`, Buffer.from('// test-only b\n'));
    remote.urls = ex.urls;
    expect(await message(svc().importLesson('a', body, actor))).toMatch(/package\/lesson.js: differs from the signed manifest/);
    expect(library.rows.size).toBe(0);
  });

  it('holds our budget, the source hosts and the keys', async () => {
    remote.urls = exportOf(key, { edit: (m) => (m.typicalSec = 1500) }).urls;
    expect(await message(svc().importLesson('a', body, actor))).toMatch(/at most 20 minutes/);
    remote.urls = exportOf(key).urls;
    expect(await message(svc({ ACTIVE_LESSON_SOURCE_HOSTS: ['other.example.org'] }).importLesson('a', body, actor))).toMatch(/lessons.example.org is not an allowed lesson source/);
    expect(await message(svc({ ACTIVE_LESSON_SOURCE_HOSTS: [] }).importLesson('a', body, actor))).toMatch(/^DEPENDENCY_UNAVAILABLE/);
    expect(await message(svc({ ACTIVE_LESSON_PUBLISHER_KEYS: undefined }).importLesson('a', body, actor))).toMatch(/ACTIVE_LESSON_PUBLISHER_KEYS is not set/);
  });

  it('accepts the content side\'s real signed osmosis export under its real public key', () => {
    const intent = JSON.parse(readFileSync(new URL('../../../../../../packages/contracts/src/fixtures/active-osmosis-intent.json', import.meta.url), 'utf8'));
    const keys = parsePublisherKeys('{"solvico-2026-11":"9pQgXpQaco5URX1SLy8fJjhE5WGeILme/2mjNRxy1mw="}');
    const checked = checkLessonExport({ manifest: intent.manifest, tutor: intent.tutor, proof: intent.proof, signature: intent.signature }, keys);
    expect(checked.manifest.contentHash).toBe(intent.contentHash);
    expect(() => checkLessonExport({ ...intent, signature: undefined }, keys)).toThrow(/not signed/);
  });
});

describe('running an active lesson', () => {
  let pin: string;
  let contentHash: string;
  beforeEach(async () => {
    const ex = exportOf(key);
    remote.urls = ex.urls;
    pin = (await svc().importLesson('ie-lesson-01', body, actor)).sha256;
    contentHash = ex.contentHash;
  });

  it('opens a run only from a live note that pins exactly this lesson', async () => {
    expect(await message(svc().run('infective-endocarditis', 'ie-lesson-01', 'd1'))).toMatch(/^NOT_FOUND/);
    notes['infective-endocarditis'] = [{ id: 'ie-lesson-01', sha256: 'f'.repeat(64) }];
    expect(await message(svc().run('infective-endocarditis', 'ie-lesson-01', 'd1'))).toMatch(/^NOT_FOUND/);
    notes['infective-endocarditis'] = [{ id: 'ie-lesson-01', sha256: pin }];
    const now = new Date('2026-12-12T15:00:00Z');
    const run = await svc().run('infective-endocarditis', 'ie-lesson-01', 'd1', now);
    expect(run).toMatchObject({ contentHash, minutes: 6, resume: true, lang: 'en-IN', targets: [{ id: 'dial', label: 'the dial' }] });
    expect(run.moments.map((m) => m.id)).toEqual(['predict-one', 'try-it']);
    expect(run.expiresAt).toBe('2026-12-12T17:00:00.000Z');
    const m = /^https:\/\/core\.skillrx\.app\/v1\/active\/r\/([^/]+)\/index\.html$/.exec(run.runUrl);
    expect(m).not.toBeNull();
    // Alpha's player reads the content hash from element 4 of the payload.
    expect(JSON.parse(Buffer.from(m![1]!.split('.')[0]!, 'base64url').toString())[4]).toBe(contentHash);
  });

  it('needs the run secret and refuses a doctor opening runs in a loop', async () => {
    notes.t = [{ id: 'ie-lesson-01', sha256: pin }];
    expect(await message(svc({ ACTIVE_LESSON_RUN_SECRET: undefined }).run('t', 'ie-lesson-01', 'd1'))).toMatch(/^DEPENDENCY_UNAVAILABLE/);
    const s = svc();
    for (let i = 0; i < 30; i++) await s.run('t', 'ie-lesson-01', 'd1');
    expect(await message(s.run('t', 'ie-lesson-01', 'd1'))).toMatch(/^RATE_LIMITED/);
    expect(await message(s.run('t', 'ie-lesson-01', 'd2'))).toBe('ok');
  });

  it('serves a run\'s files under its token, checked against the signed manifest on every read', async () => {
    const now = new Date();
    const nowSec = Math.floor(now.getTime() / 1000);
    const token = mintRunToken({ mediaId: 'ie-lesson-01', pin, contentHash, exp: nowSec + 600 }, SECRET, nowSec);
    const s = svc();
    const f = await s.file(token, 'index.html', now);
    expect(f.contentType).toBe('text/html');
    expect(f.data.toString()).toContain('<script src="lesson.js">');
    expect(await message(s.file(token, 'missing.js', now))).toMatch(/^NOT_FOUND/);
    expect(await message(s.file(token, '../index.html', now))).toMatch(/^NOT_FOUND/);
    expect(await message(s.file(token, 'tutor.json', now))).toMatch(/^NOT_FOUND/);
    expect(await message(s.file(`${token.slice(0, -2)}AA`, 'index.html', now))).toMatch(/^NOT_FOUND/);
    expect(await message(s.file(token, 'index.html', new Date(now.getTime() + 601_000)))).toMatch(/^NOT_FOUND/);
    const other = mintRunToken({ mediaId: 'ie-lesson-01', pin: 'e'.repeat(64), contentHash, exp: nowSec + 600 }, SECRET, nowSec);
    expect(await message(s.file(other, 'index.html', now))).toMatch(/^NOT_FOUND/);
    await store.put(lessonFileKey(contentHash, 'lesson.js'), Buffer.from('// swapped in the bucket\n'), 'text/javascript');
    expect(await message(s.file(token, 'lesson.js', now))).toMatch(/^NOT_FOUND/);
  });
});

describe('a signed-off lesson cannot change behind its pin', () => {
  it('keeps each signed manifest apart, even over the same files, and checks the documents it reads back', async () => {
    const a = exportOf(key);
    remote.urls = a.urls;
    const pinA = (await svc().importLesson('ie-a', body, actor)).sha256;
    const b = exportOf(key, { edit: (m) => (m.title = 'Infective endocarditis, corrected') });
    expect(b.contentHash).toBe(a.contentHash);
    remote.urls = b.urls;
    await svc().importLesson('ie-b', body, actor);
    notes.t = [{ id: 'ie-a', sha256: pinA }];
    // A fresh service (as after a restart) reads lesson A's own documents, not B's.
    expect((await svc().run('t', 'ie-a', 'd1')).title).toBe('Infective endocarditis');
    // Documents changed in the bucket are refused, not believed.
    const docsKey = `active/${a.contentHash}/docs-${pinA}.json`;
    const stored = JSON.parse(Buffer.from((await store.get(docsKey))!.bytes).toString());
    stored.manifest.title = 'Tampered';
    await store.put(docsKey, Buffer.from(JSON.stringify(stored)), 'application/json');
    expect(await message(svc().run('t', 'ie-a', 'd1'))).toMatch(/^NOT_FOUND/);
  });
});

describe('run tokens and headers', () => {
  it('reads back what it mints, and nothing else', () => {
    const t = mintRunToken({ mediaId: 'ie-lesson-01', pin: 'a'.repeat(64), contentHash: 'b'.repeat(64), exp: 1100 }, SECRET, 1000);
    expect(readRunToken(t, SECRET, 1000)).toMatchObject({ ok: true, claims: { mediaId: 'ie-lesson-01', exp: 1100 } });
    expect(readRunToken(t, `${SECRET}x`, 1000)).toEqual({ ok: false, reason: 'signature' });
    expect(readRunToken(t, SECRET, 1100)).toEqual({ ok: false, reason: 'expired' });
    expect(readRunToken(mintRunToken({ mediaId: 'x', pin: 'a'.repeat(64), contentHash: 'b'.repeat(64), exp: 1100 }, SECRET, 1000), SECRET, 1000).ok).toBe(true);
    expect(() => mintRunToken({ mediaId: 'x-1', pin: 'a'.repeat(64), contentHash: 'b'.repeat(64), exp: 1000 + 7201 }, SECRET, 1000)).toThrow(RangeError);
  });

  it('names the run path in the CSP and only the learner web as a frame', () => {
    const csp = runCsp('https://core.skillrx.app/v1/active/r/T/', frameAncestors(['https://skillrx.app', 'not an origin'], false));
    expect(csp).toContain("default-src 'none'");
    expect(csp).toContain('sandbox allow-scripts');
    expect(csp).toContain('connect-src https://core.skillrx.app/v1/active/r/T/');
    expect(csp).toContain('frame-ancestors https://skillrx.app;');
    expect(frameAncestors([], false)).toBe("'none'");
    expect(byteRange('bytes=0-9', 100)).toEqual({ start: 0, end: 9 });
    expect(byteRange('bytes=-10', 100)).toEqual({ start: 90, end: 99 });
    expect(byteRange('bytes=200-', 100)).toBe('unsatisfiable');
  });
});
