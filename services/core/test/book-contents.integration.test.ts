import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { VersionSummaryFill } from '../src/modules/content/service/version-summary-fill.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91946${run.slice(1)}`; // a fixed mobile prefix: `+9186` and eight digits of the clock is not always a mobile number
const book = `contents-book-${run}`;
const other = `contents-other-${run}`;
const slug = `contents-topic-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const A = '/v1/admin/content';

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';

const call = async (method: Method, path: string, body?: unknown) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: { authorization: `Bearer ${admin}` } });
  return { status: res.statusCode, json: res.json() as Json };
};
const pgCode = async (run: () => Promise<unknown>): Promise<string | null> => {
  try {
    await run();
    return null;
  } catch (e) {
    return (e as { code?: string }).code ?? 'unknown';
  }
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  await call('POST', '/v1/auth/start', { phone: adminPhone });
  admin = (await call('POST', '/v1/auth/verify', { phone: adminPhone, code: CODE, termsVersion: TERMS_VERSION })).json.accessToken as string;
  expect((await app.getHttpAdapter().getInstance().inject({ method: 'PATCH', url: '/v1/me', payload: { displayName: 'Contents Admin' }, headers: { authorization: `Bearer ${admin}` } })).statusCode).toBe(200);
  for (const b of [book, other]) {
    expect((await call('PUT', `${A}/books/${b}`, { title: 'Sample Book', edition: '1e', shortLabel: 'SB1', specialtyId: 'general-medicine' })).status).toBe(200);
    expect((await call('PUT', `${A}/books/${b}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 40 } })).status).toBe(200);
  }
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('the book as data: parts, sections and what a list reads of a note (R1-93)', () => {
  it('a chapter sits only in a part of its own book, and in a section only of its own part', async () => {
    const [mine] = await sql<{ id: string }[]>`select id from content.books where slug = ${book}`;
    const [theirs] = await sql<{ id: string }[]>`select id from content.books where slug = ${other}`;
    const part = async (bookId: string, number: number) => (await sql<{ id: string }[]>`insert into content.book_parts (book_id, number, title) values (${bookId}, ${number}, ${'Part ' + number}) returning id`)[0]!.id;
    const p1 = await part(mine!.id, 1);
    const p2 = await part(mine!.id, 2);
    const foreign = await part(theirs!.id, 1);
    const [s1] = await sql<{ id: string }[]>`insert into content.book_sections (part_id, number, title) values (${p1}, 1, 'Section 1') returning id`;
    const place = (v: { part_id?: string | null; section_id?: string | null }) => sql`update content.chapters set ${sql(v)} where book_id = ${mine!.id} and number = 1`;

    // A part of another book: refused by the key (23503).
    expect(await pgCode(() => place({ part_id: foreign }))).toBe('23503');
    // A section with no part named, and a section of another part: both refused.
    expect(await pgCode(() => place({ section_id: s1!.id }))).toBe('23514');
    expect(await pgCode(() => place({ part_id: p2, section_id: s1!.id }))).toBe('23503');
    // The same part or section number twice: refused.
    expect(await pgCode(() => part(mine!.id, 1))).toBe('23505');
    expect(await pgCode(() => sql`insert into content.book_sections (part_id, number, title) values (${p1}, 1, 'Again')`)).toBe('23505');
    // Its own part and that part's section: kept. A part alone is fine too (half of Harrison's parts have no sections).
    expect(await pgCode(() => place({ part_id: p1, section_id: s1!.id }))).toBeNull();
    expect(await pgCode(() => place({ part_id: p2, section_id: null }))).toBeNull();
    await place({ part_id: null });
  });

  it("a note's summary is stored with its document; a version from before the columns reads the same, and the fill stores it, drafts too", async () => {
    const doc = structuredClone(fixture);
    doc.topic.slug = slug;
    doc.topic.book = book;
    const draft = await call('POST', `${A}/import`, doc);
    expect(draft.status).toBe(200);
    const stored = (of = slug) => sql<{ meta: Json | null; outline: string[] | null; checks: number | null }[]>`
      select v.meta, v.outline, v.checks from content.topic_versions v join content.topics t on t.id = v.topic_id where t.slug = ${of}`;
    const forget = (of: string) => sql`update content.topic_versions v set meta = null, outline = null, checks = null from content.topics t where t.id = v.topic_id and t.slug = ${of}`;
    const summary = { meta: doc.topic, outline: ['1 · What a fixture is'], checks: 1 };
    expect(await stored()).toEqual([summary]);

    // A corrected draft stores the summary of the corrected document.
    const next = structuredClone(doc);
    next.topic.title = 'Sample topic, corrected';
    const replaced = await call('PUT', `${A}/topics/${slug}/draft`, next);
    expect(replaced.status).toBe(200);
    expect((await stored())[0]!.meta!.title).toBe('Sample topic, corrected');

    expect((await call('POST', `${A}/topics/${slug}/publish`, { contentHash: replaced.json.draft.contentHash, note: 'Read it.' })).status).toBe(200);
    const toc = async () => (await call('GET', `/v1/books/${book}/toc`)).json.chapters as Json[];
    const first = await toc();
    expect(first).toHaveLength(1);
    expect(first[0]!.topics).toEqual([expect.objectContaining({ slug, title: 'Sample topic, corrected', highYield: true, segments: doc.topic.segments, sections: summary.outline, checks: 1, version: 1 })]);

    // A live version and a draft written before the columns existed have none.
    const old = structuredClone(doc);
    old.topic.slug = `${slug}-old`;
    old.topic.order = 2;
    const oldDraft = await call('POST', `${A}/import`, old);
    await forget(slug);
    await forget(old.topic.slug);
    // The list reads the live one the same, from its document, and writes nothing.
    expect(await toc()).toEqual(first);
    expect(await stored()).toEqual([{ meta: null, outline: null, checks: null }]);
    // The fill stores both, the draft included: signed off later, it goes live as it is.
    const fill = app.get(VersionSummaryFill);
    expect(await fill.run()).toBeGreaterThanOrEqual(2);
    expect(await stored()).toEqual([{ ...summary, meta: next.topic }]);
    expect(await stored(old.topic.slug)).toEqual([{ ...summary, meta: old.topic }]);
    expect(await sql`select 1 from content.topic_versions where meta is null or outline is null or checks is null`).toHaveLength(0);
    expect(await fill.run()).toBe(0);
    expect(await toc()).toEqual(first);
    expect((await call('POST', `${A}/topics/${old.topic.slug}/publish`, { contentHash: oldDraft.json.draft.contentHash, note: 'Read it.' })).status).toBe(200);
    expect((await toc())[0]!.topics.map((t: Json) => [t.slug, t.sections, t.checks])).toEqual([
      [slug, summary.outline, 1],
      [old.topic.slug, summary.outline, 1],
    ]);
  });
});
