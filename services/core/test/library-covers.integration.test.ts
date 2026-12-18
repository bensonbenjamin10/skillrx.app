import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { findInLibrary, LibraryContents, LibraryHome, LibraryPart, StoredBookContents, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91972${run.slice(1)}`;
const doctorPhone = `+91971${run.slice(1)}`;
// An Obstetrics book of this run, as the Library narrative reads one, so other suites' fixtures stay out of it.
const book = `covers-${run}`;
const A = '/v1/admin/content';
const L = '/v1/library/subjects/own';
const PREV = `cv-prevention-${run}`;
const OTHER = `cv-other-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';

const call = async (method: Method, path: string, body?: unknown, token = doctor) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
/** A topic document of this run on a chapter of the book (pages inside it), covering `alsoCovers` when given. */
const doc = (slug: string, chapter: number, title: string, alsoCovers?: number[]) => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug, title, book, chapter, ...(alsoCovers ? { alsoCovers } : {}) });
  d.source.pages = { from: chapter * 10, to: chapter * 10 + 5 };
  d.drafting.draftedAt = new Date().toISOString();
  return d;
};
const issues = async (d: Json) => (await call('POST', `${A}/validate`, d, admin)).json as { valid: boolean; issues: Array<{ path: string; message: string }> };

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  // Earlier runs' Obstetrics topics start withdrawn (a disposable database), so this run's book is the subject's.
  await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.specialty_id = 'obgyn')`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  await call('PATCH', '/v1/me', { displayName: 'Covers Admin' }, admin);
  expect((await call('PUT', `${A}/books/${book}`, { title: 'A book of short chapters', edition: '1e', shortLabel: 'SC1', specialtyId: 'obgyn' }, admin)).status).toBe(200);
  const titles = ['The Practice of Medicine', 'Promoting Good Health', 'Vaccine Opposition and Hesitancy', 'Screening and Prevention of Disease'];
  for (const [i, title] of titles.entries()) expect((await call('PUT', `${A}/books/${book}/chapters/${i + 1}`, { title, pages: { from: (i + 1) * 10, to: (i + 1) * 10 + 9 } }, admin)).status).toBe(200);
});
afterAll(async () => {
  if (sql) await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug in (${PREV}, ${OTHER})`;
  await app?.close();
  await sql?.end();
});

describe('one note covers several chapters (topic.alsoCovers): the content seat groups short chapters', () => {
  it('import refuses a covered chapter that is the note’s own, named twice, or not in the book', async () => {
    expect(await issues(doc(PREV, 1, 'Prevention and screening', [1, 2, 2]))).toMatchObject({
      valid: false,
      issues: [
        { path: 'topic.alsoCovers.0', message: 'chapter 1 is this note\'s own chapter' },
        { path: 'topic.alsoCovers.2', message: 'chapter 2 is listed more than once' },
      ],
    });
    expect(await issues(doc(PREV, 1, 'Prevention and screening', [2, 99]))).toMatchObject({ valid: false, issues: [{ path: 'topic.alsoCovers.1', message: `book "${book}" has no chapter 99` }] });
  });

  it('the covering note, signed off, shows its chapters as covered: in a part, the counts, Find and the admin’s contents', async () => {
    const imported = await call('POST', `${A}/import`, doc(PREV, 1, 'Prevention and screening', [2, 4]), admin);
    expect(imported.status, JSON.stringify(imported.json)).toBe(200);
    // A draft already covers them: no other note may.
    expect(await issues(doc(OTHER, 3, 'Vaccine hesitancy', [4]))).toMatchObject({ valid: false, issues: [{ path: 'topic.alsoCovers.0', message: `chapter 4 is covered by "${PREV}" already; a chapter is covered by one note` }] });
    const drafted = StoredBookContents.parse((await call('GET', `${A}/books/${book}/contents`, undefined, admin)).json);
    expect(drafted.chapters.map((c) => [c.number, c.coveredBy])).toEqual([[1, []], [2, [{ slug: PREV, kind: 'draft' }]], [3, []], [4, [{ slug: PREV, kind: 'draft' }]]]);
    expect((await call('POST', `${A}/topics/${PREV}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin)).status).toBe(200);

    await call('PATCH', '/v1/me', { displayName: 'Dr Meera' });
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' });
    await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' });
    const h = LibraryHome.parse((await call('GET', `${L}/home`)).json.home);
    expect(h.counts).toMatchObject({ notes: 1, chapters: 4, chaptersWithNotes: 3 });
    const p = LibraryPart.parse((await call('GET', `${L}/parts/0`)).json.part);
    const by = { slug: PREV, title: 'Prevention and screening', chapter: 1, part: 0 };
    expect(p.chapters.map((c) => [c.number, c.notes.length, c.coveredBy?.slug ?? null, c.nearest?.slug ?? null])).toEqual([[1, 1, null, null], [2, 0, PREV, null], [3, 0, null, PREV], [4, 0, PREV, null]]);
    expect(p.chapters[1]!.coveredBy).toMatchObject(by);
    const c = LibraryContents.parse((await call('GET', `${L}/contents`)).json.contents);
    expect(c.chapters.map((x) => x.coveredBy)).toEqual([null, PREV, null, PREV]);
    expect(findInLibrary(c, 'promoting good health').rows).toEqual([{ kind: 'note', slug: PREV, chapter: 2, part: 0, also: null, inChapter: true }]);
    const live = StoredBookContents.parse((await call('GET', `${A}/books/${book}/contents`, undefined, admin)).json);
    expect(live.chapters[3]!.coveredBy).toEqual([{ slug: PREV, kind: 'live' }]);
  });
});
