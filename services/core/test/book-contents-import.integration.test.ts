import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { type BookContentsFile, canonicalContents, CONTENTS_PREVIEW_ROWS, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { planImport } from '../src/modules/content/domain/contents-import';
import { BOOK_CONTENTS, type BookContentsStore } from '../src/modules/content/repository/contents';
import { REVIEWED } from '../src/modules/content/service/reviewed-contents';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91965${run.slice(1)}`;
const book = `import-book-${run}`;
const other = `import-other-${run}`;
const live = `import-live-${run}`;
const draft = `import-draft-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
/** The real, reviewed contents of Harrison's 21e, under this run's book. */
const real = (): BookContentsFile => ({ ...(JSON.parse(readFileSync(new URL('../../../content/medicine/harrisons-21e.contents.json', import.meta.url), 'utf8')) as BookContentsFile), slug: book });
const hashOf = (f: BookContentsFile): string => createHash('sha256').update(canonicalContents(f)).digest('hex');
/** What a build records: the one reviewed contents file of each book. A test "merges" a file by recording its hash. */
const reviewed = new Map<string, string>();
const merged = (f: BookContentsFile): BookContentsFile => (reviewed.set(f.slug, hashOf(f)), f);
const A = '/v1/admin/content';
const C = `${A}/books/${book}/contents`;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';

const call = async (method: Method, path: string, body?: unknown) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: { authorization: `Bearer ${admin}` } });
  return { status: res.statusCode, json: res.json() as Json };
};
/** What the import may write, counted: parts, sections, chapters and audit rows of this run's book. */
const counts = async () => {
  const [r] = await sql<{ parts: number; sections: number; chapters: number; audits: number }[]>`
    select (select count(*)::int from content.book_parts p join content.books b on b.id = p.book_id where b.slug = ${book}) as parts,
           (select count(*)::int from content.book_sections s join content.book_parts p on p.id = s.part_id join content.books b on b.id = p.book_id where b.slug = ${book}) as sections,
           (select count(*)::int from content.chapters c join content.books b on b.id = c.book_id where b.slug = ${book}) as chapters,
           (select count(*)::int from content.audit where target = ${'book:' + book} and action = 'content.book.contents.import') as audits`;
  return r!;
};
const chapter = async (number: number) =>
  (
    await sql<Json[]>`
      select c.title, c.part, p.number as "partNumber", s.number as section, c.page_from as "pageFrom", c.page_to as "pageTo"
      from content.chapters c join content.books b on b.id = c.book_id
      left join content.book_parts p on p.id = c.part_id left join content.book_sections s on s.id = c.section_id
      where b.slug = ${book} and c.number = ${number}`
  )[0];
/** This run's notes, whole (each topic row and every column of each version): an import must leave them byte for byte as they were. */
const versions = () =>
  sql<Json[]>`select to_jsonb(t) as topic, to_jsonb(v) as version, md5(v.document::text) as doc from content.topic_versions v join content.topics t on t.id = v.topic_id where t.slug in (${live}, ${draft}) order by t.slug, v.version`;
const note = (slug: string, chapterNumber: number, pages: { from: number; to: number }) => {
  const d = structuredClone(fixture);
  d.topic.slug = slug;
  d.topic.book = book;
  d.topic.chapter = chapterNumber;
  d.source.pages = pages;
  return d;
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] }, [{ token: REVIEWED, value: reviewed }]);
  await call('POST', '/v1/auth/start', { phone: adminPhone });
  admin = (await call('POST', '/v1/auth/verify', { phone: adminPhone, code: CODE, termsVersion: TERMS_VERSION })).json.accessToken as string;
  expect((await app.getHttpAdapter().getInstance().inject({ method: 'PATCH', url: '/v1/me', payload: { displayName: 'Import Admin' }, headers: { authorization: `Bearer ${admin}` } })).statusCode).toBe(200);
  for (const b of [book, other]) expect((await call('PUT', `${A}/books/${b}`, { title: 'Import Book', edition: '21e', shortLabel: 'IB21', specialtyId: 'general-medicine' })).status).toBe(200);
  // The book as staging holds it before its contents are imported: a few chapters saved one at a time, with the
  // pages and names of an earlier guess, one of them under a part typed by hand; and a chapter the print does not have.
  const put = (n: number, body: Json) => call('PUT', `${A}/books/${book}/chapters/${n}`, body);
  expect((await put(20, { title: 'Fever of unknown origin', pages: { from: 137, to: 143 } })).status).toBe(200);
  expect((await put(126, { title: 'Community-acquired pneumonia', pages: { from: 1009, to: 1019 }, part: 'Infectious diseases' })).status).toBe(200);
  expect((await put(900, { title: 'An appendix of ours', pages: { from: 9000, to: 9010 } })).status).toBe(200);
  // A live note on chapter 20, written from the old pages, and a draft on chapter 126.
  const d = await call('POST', `${A}/import`, note(live, 20, { from: 137, to: 143 }));
  expect(d.status, JSON.stringify(d.json)).toBe(200);
  expect((await call('POST', `${A}/topics/${live}/publish`, { contentHash: d.json.draft.contentHash, note: 'Read it.' })).status).toBe(200);
  expect((await call('POST', `${A}/import`, note(draft, 126, { from: 1009, to: 1012 }))).status).toBe(200);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('an admin imports a book’s contents from its reviewed file: preview, then import (R1-94)', () => {
  let preview: Json;

  it('only the reviewed file the build records is read; its preview says what would change and writes nothing', async () => {
    const before = await counts();
    // No reviewed file is recorded for this book yet: refused, whatever is sent.
    const unknown = await call('POST', `${C}/preview`, real());
    expect([unknown.status, unknown.json.error.code]).toEqual([400, 'VALIDATION_FAILED']);
    expect(unknown.json.error.message).toContain('records no reviewed contents file');
    merged(real());
    // A retyped copy (one name differs): refused, and the answer does not say what the hash should be.
    const retyped = real();
    retyped.parts[4]!.sections![0]!.chapters[0]!.title += 's';
    for (const r of [await call('POST', `${C}/preview`, retyped), await call('PUT', C, { file: retyped, hash: hashOf(retyped), base: '0'.repeat(64) })]) {
      expect([r.status, r.json.error.code]).toEqual([400, 'VALIDATION_FAILED']);
      expect(r.json.error.message).toContain('not the reviewed contents file');
      expect(JSON.stringify(r.json)).not.toContain(hashOf(real()));
    }
    const r = await call('POST', `${C}/preview`, real());
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    preview = r.json;
    expect(await counts()).toEqual(before);
    expect(before).toEqual({ parts: 0, sections: 0, chapters: 3, audits: 0 });
    expect(preview).toMatchObject({
      book,
      hash: hashOf(real()),
      unchanged: false,
      counts: { parts: { total: 20, added: 20, changed: 0 }, sections: { total: 58, added: 58, changed: 0 }, chapters: { total: 492, added: 490, changed: 2 }, kept: 1 },
      more: 490 - CONTENTS_PREVIEW_ROWS,
      warningsLeftOut: 0,
    });
    expect(preview.base).toMatch(/^[0-9a-f]{64}$/);
    // The two chapters that have notes lead, each with what it is and what it becomes.
    expect((preview.chapters as Json[]).slice(0, 2)).toEqual([
      {
        number: 20,
        notes: { live: 1, drafts: 0 },
        before: { title: 'Fever of unknown origin', part: null, partNumber: null, section: null, pageFrom: 137, pageTo: 143 },
        after: { title: 'Fever of Unknown Origin', part: 'Cardinal Manifestations and Presentation of Diseases', partNumber: 2, section: 2, pageFrom: 145, pageTo: 151 },
      },
      {
        number: 126,
        notes: { live: 0, drafts: 1 },
        before: { title: 'Community-acquired pneumonia', part: 'Infectious diseases', partNumber: null, section: null, pageFrom: 1009, pageTo: 1019 },
        after: expect.objectContaining({ title: 'Pneumonia', part: 'Infectious Diseases', partNumber: 5, pageFrom: 1009, pageTo: 1019 }),
      },
    ]);
    expect((preview.chapters as Json[]).length).toBe(2 + CONTENTS_PREVIEW_ROWS);
    expect((preview.warnings as Json[]).map((w) => [w.kind, w.chapter, w.topic])).toEqual([
      ['partRenamed', null, null],
      ['notePages', 20, live],
      ['noteChapterTitle', 20, live],
      ['noteChapterTitle', 126, draft],
      ['notInFile', 900, null],
    ]);
  });

  it('refuses a file that is not the one previewed, a book that moved since, another book’s file and a file that breaks a rule, writing nothing', async () => {
    const before = await counts();
    const file = real();
    const wrongHash = await call('PUT', C, { file, hash: 'f'.repeat(64), base: preview.base });
    expect([wrongHash.status, wrongHash.json.error.code]).toEqual([409, 'CONFLICT']);
    const wrongBase = await call('PUT', C, { file, hash: preview.hash, base: '0'.repeat(64) });
    expect([wrongBase.status, wrongBase.json.error.code]).toEqual([409, 'CONFLICT']);
    expect(wrongBase.json.error.message).toContain('changed since this preview');
    expect(JSON.stringify(wrongHash.json)).not.toContain(preview.hash);

    const theirs = await call('POST', `${A}/books/${other}/contents/preview`, file);
    expect([theirs.status, theirs.json.error.code]).toEqual([400, 'VALIDATION_FAILED']);
    expect((await call('POST', `${A}/books/no-such-book-${run}/contents/preview`, merged({ ...file, slug: `no-such-book-${run}` }))).status).toBe(404);

    const gap = real();
    gap.parts[0]!.chapters![3]!.number = 40;
    const broken = await call('POST', `${C}/preview`, gap);
    expect([broken.status, broken.json.error.code]).toEqual([400, 'VALIDATION_FAILED']);
    expect(broken.json.error.issues[0]).toMatchObject({ path: 'chapter 40' });
    expect((await call('PUT', C, { file: merged(gap), hash: hashOf(gap), base: preview.base })).status).toBe(400);
    merged(real());
    // Not a contents file at all.
    expect((await call('POST', `${C}/preview`, { schema: 1, slug: book })).status).toBe(400);
    expect(await counts()).toEqual(before);
  });

  it('a failure part of the way leaves nothing behind', async () => {
    const before = await counts();
    const store = app.get<BookContentsStore>(BOOK_CONTENTS);
    const doomed = store.import(
      book,
      (stored) => {
        const plan = planImport(stored, real());
        // The parts and sections go in first; then a chapter the database refuses (a page before page 1).
        plan.chapters.add[5] = { ...plan.chapters.add[5]!, pageFrom: 0 };
        return { plan, detail: {} };
      },
      { doctorId: '00000000-0000-4000-8000-000000000000', traceId: 'test' },
      new Date(),
    );
    await expect(doomed).rejects.toThrow();
    expect(await counts()).toEqual(before);
  });

  it('the import writes the whole book at once, with one audit row, and touches no note', async () => {
    const notesBefore = await versions();
    expect(notesBefore).toHaveLength(2);
    const r = await call('PUT', C, { file: real(), hash: preview.hash, base: preview.base });
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    expect(r.json).toEqual({ book, hash: preview.hash, changed: true, counts: preview.counts });
    expect(await counts()).toEqual({ parts: 20, sections: 58, chapters: 493, audits: 1 });

    // The checked pages, the printed names, each chapter in its numbered part and section.
    expect(await chapter(20)).toEqual({ title: 'Fever of Unknown Origin', part: 'Cardinal Manifestations and Presentation of Diseases', partNumber: 2, section: 2, pageFrom: 145, pageTo: 151 });
    expect(await chapter(126)).toMatchObject({ part: 'Infectious Diseases', partNumber: 5, pageFrom: 1009, pageTo: 1019 });
    expect(await chapter(405)).toMatchObject({ title: 'Diabetes Mellitus: Complications', part: 'Endocrinology and Metabolism', pageFrom: 3120, pageTo: 3128 });
    // A part with no sections; the book's last chapter, open-ended; the chapter the file does not name, as it was.
    expect(await chapter(1)).toMatchObject({ partNumber: 1, section: null, pageFrom: 1 });
    expect(await chapter(492)).toMatchObject({ partNumber: 20, pageTo: null });
    expect(await chapter(900)).toEqual({ title: 'An appendix of ours', part: null, partNumber: null, section: null, pageFrom: 9000, pageTo: 9010 });

    const [audit] = await sql<Json[]>`select detail, actor_id from content.audit where target = ${'book:' + book} and action = 'content.book.contents.import'`;
    expect(audit!.detail).toMatchObject({ hash: preview.hash, counts: preview.counts, kept: { chapters: [900] } });
    expect((audit!.detail.chapters as Json[]).map((c) => [c.before.number, c.before.pageFrom, c.after.pageFrom])).toEqual([[20, 137, 145], [126, 1009, 1009]]);

    // No note changed: every version row is what it was, its document, hash, pages and chapter name included.
    expect(await versions()).toEqual(notesBefore);
    // What the Library, the Path and Your weeks group by is the printed part name now (they read the chapter's `part`).
    const toc = (await call('GET', `/v1/books/${book}/toc`)).json.chapters as Json[];
    expect(toc.map((c) => [c.number, c.title, c.part, c.pages])).toEqual([[20, 'Fever of Unknown Origin', 'Cardinal Manifestations and Presentation of Diseases', { from: 145, to: 151 }]]);
  });

  it('the same import again changes nothing and writes no audit row; the book then shows as stored', async () => {
    const again = await call('PUT', C, { file: real(), hash: preview.hash, base: preview.base });
    expect(again.status).toBe(200);
    expect(again.json).toMatchObject({ changed: false, counts: { chapters: { total: 492, added: 0, changed: 0 }, kept: 1 } });
    expect((await counts()).audits).toBe(1);
    const p = (await call('POST', `${C}/preview`, real())).json;
    expect(p).toMatchObject({ unchanged: true, more: 0, counts: { parts: { added: 0, changed: 0 }, sections: { added: 0, changed: 0 } } });
    expect(p.base).not.toBe(preview.base);
    // Chapters with notes are still listed, unchanged; the notes' own pages and names still warn until they are replaced.
    expect((p.chapters as Json[]).map((c) => c.number)).toEqual([20, 126]);
    expect((p.warnings as Json[]).map((w) => w.kind)).toEqual(['notePages', 'noteChapterTitle', 'noteChapterTitle', 'notInFile']);

    const stored = (await call('GET', C)).json;
    expect(stored.imported).toMatchObject({ hash: preview.hash });
    expect(stored.parts).toHaveLength(20);
    expect(stored.parts[1]).toMatchObject({ number: 2, title: 'Cardinal Manifestations and Presentation of Diseases', sections: expect.any(Array) });
    expect((stored.parts as Json[]).reduce((n, x) => n + (x.chapters as number), 0)).toBe(492);
    expect((stored.parts as Json[]).flatMap((x) => x.sections as Json[])).toHaveLength(58);
    expect(stored.chapters).toHaveLength(493);
    expect((stored.chapters as Json[]).find((c) => c.number === 20)).toMatchObject({ partNumber: 2, section: 2, notes: { live: 1, drafts: 0 } });
    // A book whose contents were never imported says so.
    expect((await call('GET', `${A}/books/${other}/contents`)).json).toEqual({ book: other, imported: null, parts: [], chapters: [] });
  });

  it('a chapter of an imported book is no longer saved on its own; another book’s still is', async () => {
    const before = await chapter(20);
    const r = await call('PUT', `${A}/books/${book}/chapters/20`, { title: 'Typed by hand', pages: { from: 1, to: 2 } });
    expect([r.status, r.json.error.code]).toEqual([409, 'CONFLICT']);
    expect(r.json.error.message).toContain('contents file');
    expect((await call('PUT', `${A}/books/${book}/chapters/901`, { title: 'New by hand', pages: { from: 9100, to: 9101 } })).status).toBe(409);
    expect(await chapter(20)).toEqual(before);
    expect((await counts()).chapters).toBe(493);
    expect((await call('PUT', `${A}/books/${other}/chapters/1`, { title: 'One', pages: { from: 1, to: 9 } })).status).toBe(200);
  });

  it('a corrected file later: a name that goes warns, chapters move between parts and sections, a stale preview is refused, nothing is removed', async () => {
    const next = real();
    next.parts[4]!.title = 'Infections';
    // Chapter 12 leaves part 1 (which has no sections) for the first section of part 2; part 4 loses its sections.
    next.parts[1]!.sections![0]!.chapters.unshift(next.parts[0]!.chapters!.pop()!);
    const four = next.parts[3]!;
    const first = four.sections![0]!.chapters[0]!.number;
    four.chapters = four.sections!.flatMap((x) => x.chapters);
    delete four.sections;
    merged(next);
    const p = (await call('POST', `${C}/preview`, next)).json;
    expect(p.parts).toEqual([{ number: 5, title: 'Infections', was: 'Infectious Diseases' }]);
    expect(p.counts.parts).toEqual({ total: 20, added: 0, changed: 1 });
    const warned = (p.warnings as Json[]).filter((w) => w.kind === 'partRenamed' || w.message.includes('Section'));
    expect(warned[0]!.message).toMatch(/^No part is called "Infectious Diseases" any more: chapters .* go to "Infections"\. A doctor who chose/);
    // Chapter 12's move names no lost choice (both parts remain); part 4's three stored sections stay, empty.
    expect(warned.slice(1).map((w) => w.message)).toEqual([1, 2, 3].map((n) => `Section ${n} of part 4 is stored and is not in the file. It stays.`));

    // A draft is written meanwhile: the notes are part of what was previewed, so this preview is stale.
    expect((await call('POST', `${A}/import`, note(`${draft}-b`, 126, { from: 1010, to: 1011 }))).status).toBe(200);
    const stale = await call('PUT', C, { file: next, hash: p.hash, base: p.base });
    expect([stale.status, stale.json.error.code]).toEqual([409, 'CONFLICT']);
    expect(await chapter(126)).toMatchObject({ part: 'Infectious Diseases' });

    // Previewed again and confirmed twice at once: one import writes, the other finds nothing left to change.
    const p2 = (await call('POST', `${C}/preview`, next)).json;
    const both = await Promise.all([1, 2].map(() => call('PUT', C, { file: next, hash: p2.hash, base: p2.base })));
    expect(both.map((r) => [r.status, r.json.changed]).sort()).toEqual([[200, false], [200, true]]);
    expect(await chapter(126)).toMatchObject({ part: 'Infections', partNumber: 5 });
    expect(await chapter(12)).toMatchObject({ part: 'Cardinal Manifestations and Presentation of Diseases', partNumber: 2, section: 1 });
    expect(await chapter(first)).toMatchObject({ partNumber: 4, section: null });
    expect(await counts()).toEqual({ parts: 20, sections: 58, chapters: 493, audits: 2 });
  });
});
