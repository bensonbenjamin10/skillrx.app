import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { findInLibrary, LibraryContents, LibraryHome, LibraryPart, TERMS_VERSION, TodayResponse, TopicRead } from '@skillrx/contracts';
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
const adminPhone = `+91974${run.slice(1)}`;
const doctorPhone = `+91973${run.slice(1)}`;
// Two books of one subject, added obstetrics first: their slugs and titles sort the other way round.
const OBS = `two-z-obstetrics-${run}`;
const GYN = `two-a-gynecology-${run}`;
const A = '/v1/admin/content';
const L = '/v1/library/subjects';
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
/** A signed-off note on a chapter of `book`, on its placeholder page. */
const publish = async (book: string, slug: string, chapter: number, title: string) => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug, title, book, chapter });
  d.source.pages = { from: 1 };
  for (const b of d.blocks) delete b.page;
  for (const q of d.questions) for (const r of q.explanation.references ?? []) delete r.page;
  d.drafting.draftedAt = new Date().toISOString();
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  expect((await call('POST', `${A}/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin)).status).toBe(200);
};
const putBook = (slug: string, title: string, more: object = {}) => call('PUT', `${A}/books/${slug}`, { title, edition: '4e', shortLabel: 'W1', specialtyId: 'obgyn', ...more }, admin);
const slugs = { ob: `two-ob-${run}`, gy1: `two-gy1-${run}`, gy2: `two-gy2-${run}` };

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  // Earlier runs' Obstetrics topics start withdrawn (a disposable database), so this run's books are the subject's.
  await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.specialty_id = 'obgyn')`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  await call('PATCH', '/v1/me', { displayName: 'Two Books Admin' }, admin);
  for (const [slug, title] of [[OBS, 'Obstetrics'], [GYN, 'Gynecology']] as const) {
    expect((await putBook(slug, title, { pagesVerified: false })).json).toMatchObject({ pagesVerified: false });
    for (const n of [1, 2]) expect((await call('PUT', `${A}/books/${slug}/chapters/${n}`, { title: `${title} chapter ${n}`, pages: { from: 1 }, part: `${title} part` }, admin)).status).toBe(200);
  }
  await publish(OBS, slugs.ob, 1, 'Preeclampsia');
  await publish(GYN, slugs.gy1, 1, 'Fibroids');
  await publish(GYN, slugs.gy2, 2, 'Endometriosis');
  await call('PATCH', '/v1/me', { displayName: 'Dr Meera' });
  await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' });
  await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' });
});
afterAll(async () => {
  if (sql) await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug in ${sql(Object.values(slugs))}`;
  await app?.close();
  await sql?.end();
});

const home = async (at: string) => LibraryHome.parse((await call('GET', `${L}/${at}/home`)).json.home);

describe('a subject with two books, their pages not verified (ADR-0040)', () => {
  it('Home opens the book added first and lists both; the other opens by its slug, still the doctor’s own subject', async () => {
    const first = await home('own');
    expect(first).toMatchObject({ own: true, book: { slug: OBS }, counts: { notes: 1, chapters: 2 } });
    expect(first.books.map((b) => [b.slug, b.notes, b.read, b.today])).toEqual([[OBS, 1, 0, true], [GYN, 2, 0, false]]);
    const second = await home(GYN);
    expect(second).toMatchObject({ own: true, subject: { id: 'obgyn' }, book: { slug: GYN }, today: null, counts: { notes: 2, chapters: 2 } });
    expect(second.books).toEqual(first.books);
    expect((await call('GET', `${L}/no-such-book/home`)).status).toBe(404);
  });

  it('Today’s plan holds the notes of both books', async () => {
    const { today } = TodayResponse.parse((await call('GET', '/v1/today')).json);
    expect(today!.progress.topicsTotal).toBe(3);
    expect(today!.session?.topic.slug).toBe(slugs.ob);
    expect(today!.progress.chapters.map((c) => c.title)).toEqual(['Obstetrics chapter 1', 'Gynecology chapter 1', 'Gynecology chapter 2']);
  });

  it('with the first book read, every route opens on the one that holds today’s note', async () => {
    const own = (await call('GET', '/v1/me')).json.id as string;
    const yesterday = new Date(Date.now() - 86_400_000);
    await sql`insert into learning.completions ${sql({ doctor_id: own, topic_slug: slugs.ob, topic_version: 1, reading_seconds: 600, completed_at: yesterday })}`;
    const now = await home('own');
    expect(now).toMatchObject({ book: { slug: GYN }, today: { slug: slugs.gy1 } });
    expect(now.books.map((b) => [b.slug, b.read, b.today, b.left])).toEqual([[OBS, 1, false, null], [GYN, 0, true, null]]);
    expect((await call('GET', `${L}/own/parts/0`)).json.part.book.slug).toBe(GYN);
    expect((await call('GET', `${L}/own/contents`)).json.contents).toMatchObject({ hash: now.contentsHash, book: { slug: GYN } });
    expect((await call('GET', `${L}/own/states`)).json.states.notes).toHaveLength(2);
    expect(await home(OBS)).toMatchObject({ book: { slug: OBS }, today: null });
    // Read today, the day's reading is done and there is no today's note: the book of the next one stays open.
    await sql`update learning.completions set completed_at = now() where doctor_id = ${own}`;
    expect(await home('own')).toMatchObject({ book: { slug: GYN } });
    await sql`delete from learning.completions where doctor_id = ${own}`;
  });

  it('no answer names a page, and Find looks in the book asked for', async () => {
    const part = LibraryPart.parse((await call('GET', `${L}/${GYN}/parts/0`)).json.part);
    expect(part.chapters.map((c) => [c.pages, c.notes[0]!.chapter.pages])).toEqual([[null, null], [null, null]]);
    const contents = LibraryContents.parse((await call('GET', `${L}/${GYN}/contents`)).json.contents);
    expect(findInLibrary(contents, 'p 1').rows).toEqual([]);
    expect(findInLibrary(contents, 'fibroids').rows).toMatchObject([{ slug: slugs.gy1 }]);
    expect(findInLibrary(contents, 'preeclampsia').rows).toEqual([]);
    expect(TopicRead.parse((await call('GET', `/v1/topics/${slugs.gy1}`)).json).trust.pages).toBeNull();
  });

  it('a note may not name a page of such a book, and saving the book without the mark keeps it', async () => {
    const d = structuredClone(fixture);
    Object.assign(d.topic, { slug: `two-paged-${run}`, book: OBS, chapter: 2 });
    d.source.pages = { from: 1 };
    d.blocks[0].page = { from: 1 };
    const checked = (await call('POST', `${A}/validate`, d, admin)).json;
    expect(checked.issues).toContainEqual({ path: 'blocks.0.page', message: `the pages of "${OBS}" are not verified, so a note names none` });
    delete d.blocks[0].page;
    d.questions[0].explanation.references = [{ source: 'Williams', page: 1 }];
    expect((await call('POST', `${A}/validate`, d, admin)).json.issues).toContainEqual(expect.objectContaining({ path: 'questions.0.explanation.references.0.page' }));
    expect((await putBook(OBS, 'Obstetrics')).json).toMatchObject({ pagesVerified: false });
  });

  it('once the pages are verified they show', async () => {
    const early = await putBook(GYN, 'Gynecology', { pagesVerified: true });
    expect([early.status, early.json.error.code]).toEqual([409, 'CONFLICT']);
    await call('PUT', `${A}/books/${GYN}/chapters/2`, { title: 'Gynecology chapter 2', pages: { from: 30 } }, admin);
    expect((await putBook(GYN, 'Gynecology', { pagesVerified: true })).json).toMatchObject({ pagesVerified: true });
    const part = LibraryPart.parse((await call('GET', `${L}/${GYN}/parts/0`)).json.part);
    expect(part.chapters.map((c) => c.pages)).toEqual([{ from: 1, to: 29 }, { from: 30, to: null }]);
  });

  it('the pages cannot be hidden again while a note names one', async () => {
    await sql`update content.topic_versions set document = jsonb_set(document, '{blocks,0,page}', '{"from": 31}') where topic_id = (select id from content.topics where slug = ${slugs.gy2})`;
    const late = await putBook(GYN, 'Gynecology', { pagesVerified: false });
    expect([late.status, late.json.error.code]).toEqual([409, 'CONFLICT']);
  });
});
