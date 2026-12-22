import { createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { type BookContentsFile, canonicalContents, canonicalLibraryContents, findInLibrary, LibraryContents, LibraryHome, LibraryPart, LibraryStates, minutesOf, sectionName, sectionsRead, shareAhead, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { REVIEWED } from '../src/modules/content/service/reviewed-contents';
import { ApiCallError, type ApiCaller } from '../src/modules/ops/service/mcp-api';
import { LIBRARY_TOOLS } from '../src/modules/ops/service/mcp-tools/library.tools';
import type { ReadTool } from '../src/modules/ops/service/mcp-tool-types';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91975${run.slice(1)}`;
const doctorPhone = `+91974${run.slice(1)}`;
const otherPhone = `+91973${run.slice(1)}`;
// The narrative reads an Obstetrics book, so other suites' Medicine and Surgery fixtures in the same database stay
// out of it. The book is the real Harrison's 21e contents under this run's slug.
const book = `libbook-${run}`;
const A = '/v1/admin/content';
const L = '/v1/library/subjects';
const FUO = `lb-fuo-${run}`;
const CAP = `lb-cap-${run}`;
const IE = `lb-ie-${run}`;
const AKI = `lb-aki-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const file: BookContentsFile = { ...(JSON.parse(readFileSync(new URL('../../../content/medicine/harrisons-21e.contents.json', import.meta.url), 'utf8')) as BookContentsFile), slug: book };
/** The file's chapters of a part, in order. */
const chaptersOf = (part: number): number[] => {
  const p = file.parts.find((x) => x.number === part)!;
  return (p.sections ? p.sections.flatMap((s) => s.chapters) : p.chapters!).map((c) => c.number);
};
/** What a build records: the one reviewed contents file of each book. */
const reviewed = new Map<string, string>([[book, createHash('sha256').update(canonicalContents(file)).digest('hex')]]);

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let other = '';

const call = async (method: Method, path: string, body?: unknown, token = doctor) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
/** A note of this run on a chapter of the book, imported and signed off. One quick check, 12 minutes for a resident. */
const publish = async (slug: string, chapter: number, title: string, pages: { from: number; to: number }, aliases?: string[]) => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug, title, book, chapter, ...(aliases ? { aliases } : {}) });
  d.source.pages = pages;
  d.drafting.draftedAt = new Date().toISOString();
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  const published = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin);
  expect(published.status, JSON.stringify(published.json)).toBe(200);
};
const get = async (path: string, token = doctor) => {
  const r = await call('GET', `${L}/${path}`, undefined, token);
  expect(r.status, `${path}: ${JSON.stringify(r.json).slice(0, 400)}`).toBe(200);
  return r.json;
};
// Every answer is parsed by its contract in strict form: a key the contract does not name fails here, not in the app.
const home = async (token = doctor, subject = 'own') => LibraryHome.parse((await get(`${subject}/home`, token)).home);
const part = async (number: number, token = doctor, subject = 'own') => LibraryPart.parse((await get(`${subject}/parts/${number}`, token)).part);
const contents = async (token = doctor, subject = 'own') => LibraryContents.parse((await get(`${subject}/contents`, token)).contents);
const states = async (token = doctor, subject = 'own') => Object.fromEntries(LibraryStates.parse((await get(`${subject}/states`, token)).states).notes.map((n) => [n.slug, n]));
const place = (slug: string, blockId: string) => call('PUT', `/v1/learning/topics/${slug}/position`, { blockId, at: new Date().toISOString(), sentAt: new Date().toISOString() });
const BLOCKS = (fixture.blocks as Json[]).map((b) => b.id as string);
/** The admin connector's tool, run as it runs: over the real routes, here with the doctor's own session. */
const api: ApiCaller = { call: async (req) => (({ status, json }) => ({ status, body: json }))(await call(req.method as Method, req.path, req.body)) };
const tryFind = (input: { q: string; subject?: string; part?: number }) => (LIBRARY_TOOLS[0] as ReadTool).run({ api, doctorId: '' }, input);

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  // Earlier runs' Obstetrics topics start withdrawn (a disposable database), so this run's book is the subject's.
  await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.specialty_id = 'obgyn')`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] }, [{ token: REVIEWED, value: reviewed }]);
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  other = await signIn(otherPhone);
  await call('PATCH', '/v1/me', { displayName: 'Book Admin' }, admin);
  expect((await call('PUT', `${A}/books/${book}`, { title: 'The whole book', edition: '21e', shortLabel: 'WB21', specialtyId: 'obgyn' }, admin)).status).toBe(200);
});
afterAll(async () => {
  // Leave no live Obstetrics note behind for the suites that follow in this database.
  if (sql) await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug in (${FUO}, ${CAP}, ${IE}, ${AKI})`;
  await app?.close();
  await sql?.end();
});

describe('a resident opens the Library of a whole book: Home, a part, Find’s contents and her states (R1-95)', () => {
  it('needs a signed-in doctor, and answers nothing before onboarding is finished', async () => {
    for (const path of ['own/home', 'own/parts/5', 'own/contents', 'own/states']) {
      expect((await call('GET', `${L}/${path}`, undefined, '')).status, path).toBe(401);
    }
    expect(await get('own/home')).toEqual({ home: null });
    expect(await get('own/parts/5')).toEqual({ part: null });
    expect(await get('own/contents')).toEqual({ contents: null });
    expect(await get('own/states')).toEqual({ states: null });
  });

  it('with nothing published for her subject: Home says so honestly, and there is no part, contents or states to read', async () => {
    await call('PATCH', '/v1/me', { displayName: 'Dr Anjali' });
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' });
    await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' });
    const h = await home();
    expect(h).toMatchObject({ subject: { id: 'obgyn' }, own: true, book: null, contentsHash: null, parts: [], continue: null, today: null, stand: { slugs: [], first: [] } });
    expect(h.counts).toEqual({ notes: 0, read: 0, highYield: 0, highYieldRead: 0, short: 0, shortRead: 0, shortHighYield: 0, shortHighYieldRead: 0, chapters: 0, chaptersWithNotes: 0 });
    for (const path of ['own/parts/5', 'own/contents', 'own/states']) {
      const r = await call('GET', `${L}/${path}`);
      expect([r.status, r.json.error.code], path).toEqual([404, 'NOT_FOUND']);
    }
    expect((await call('GET', `${L}/not-a-subject/home`)).status).toBe(404);
    // The admin's tool says the same, in the route's own words.
    const refused = await tryFind({ q: 'pneumonia' }).catch((e: unknown) => e);
    expect(refused).toBeInstanceOf(ApiCallError);
    expect([(refused as ApiCallError).code, (refused as ApiCallError).message]).toEqual(['NOT_FOUND', 'Nothing is published for this subject yet.']);
  });

  it('a book whose contents were never imported is one untitled part, 0, holding every chapter saved so far', async () => {
    const put = (n: number, body: Json) => call('PUT', `${A}/books/${book}/chapters/${n}`, body, admin);
    // The admin's route lets a chapter be saved without its last page: this one is.
    expect((await put(126, { title: 'Pneumonia (as typed)', pages: { from: 1009 }, part: 'Infectious diseases' })).status).toBe(200);
    expect((await put(310, { title: 'Acute kidney injury (as typed)', pages: { from: 2296, to: 2308 } })).status).toBe(200);
    await publish(CAP, 126, 'Community-acquired pneumonia', { from: 1009, to: 1019 }, ['CAP']);
    await publish(AKI, 310, 'Acute kidney injury', { from: 2296, to: 2308 }, ['AKI', 'acute renal failure']);
    const h = await home();
    expect(h).toMatchObject({ book: { slug: book, shortLabel: 'WB21' }, elsewhere: null, today: { slug: CAP, part: 0 } });
    expect(h.parts).toEqual([{ number: 0, title: null, counts: { notes: 2, read: 0, highYield: 2, highYieldRead: 0, short: 2, shortRead: 0, shortHighYield: 2, shortHighYieldRead: 0, chapters: 2, chaptersWithNotes: 2 }, today: true }]);
    const p = await part(0);
    expect(p).toMatchObject({ number: 0, title: null, sections: [], parts: [{ number: 0, title: null, notes: 2, read: 0 }] });
    expect(p.chapters.map((c) => [c.number, c.section, c.notes.map((n) => n.slug)])).toEqual([[126, null, [CAP]], [310, null, [AKI]]]);
    expect((await call('GET', `${L}/own/parts/5`)).status).toBe(404);
    const c = await contents();
    expect(c.parts).toEqual([]);
    expect(c.chapters.map((x) => [x.number, x.part, x.section])).toEqual([[126, 0, null], [310, 0, null]]);
    expect(c.hash).toBe(h.contentsHash);
    // The chapter saved without a last page ends where the next begins, on every read; the last one's is as saved.
    expect(c.chapters.map((x) => x.pages)).toEqual([{ from: 1009, to: 2295 }, { from: 2296, to: 2308 }]);
    expect(p.chapters.map((x) => x.pages)).toEqual([{ from: 1009, to: 2295 }, { from: 2296, to: 2308 }]);
    expect(p.chapters[0]!.notes[0]!.chapter).toEqual({ number: 126, title: 'Pneumonia (as typed)', pages: { from: 1009, to: 2295 } });
    expect(findInLibrary(c, 'p 2000').rows).toEqual([{ kind: 'note', slug: CAP, chapter: 126, part: 0, also: null, inChapter: false }]);
  });

  it('once the admin imports the book’s contents: twenty parts in book order, 492 chapters, and the same notes in their parts', async () => {
    const before = await home();
    const preview = await call('POST', `${A}/books/${book}/contents/preview`, file, admin);
    expect(preview.status, JSON.stringify(preview.json).slice(0, 400)).toBe(200);
    const imported = await call('PUT', `${A}/books/${book}/contents`, { file, hash: preview.json.hash, base: preview.json.base }, admin);
    expect(imported.status, JSON.stringify(imported.json).slice(0, 400)).toBe(200);
    await publish(FUO, 20, 'Fever of unknown origin', { from: 145, to: 151 });
    await publish(IE, 128, 'Infective endocarditis', { from: 1022, to: 1033 });

    const h = await home();
    expect(h.counts).toEqual({ notes: 4, read: 0, highYield: 4, highYieldRead: 0, short: 4, shortRead: 0, shortHighYield: 4, shortHighYieldRead: 0, chapters: 492, chaptersWithNotes: 4 });
    expect(h.parts.map((p) => p.number)).toEqual(Array.from({ length: 20 }, (_, n) => n + 1));
    expect(h.parts.map((p) => p.title)).toEqual(file.parts.map((p) => p.title));
    expect(h.parts.map((p) => p.counts.chapters)).toEqual(file.parts.map((p) => chaptersOf(p.number).length));
    expect(h.parts.filter((p) => p.counts.notes).map((p) => [p.number, p.title, p.counts.notes, p.counts.chaptersWithNotes])).toEqual([
      [2, 'Cardinal Manifestations and Presentation of Diseases', 1, 1],
      [5, 'Infectious Diseases', 2, 2],
      [9, 'Disorders of the Kidney and Urinary Tract', 1, 1],
    ]);
    // The contents changed (parts, names, two more notes), so their name did.
    expect(h.contentsHash).toMatch(/^[0-9a-f]{64}$/);
    expect(h.contentsHash).not.toBe(before.contentsHash);
    // Today's note is the one Today offers, with the same minutes; the part that holds it says so.
    const today = (await call('GET', '/v1/today')).json.today.session.topic as Json;
    expect(h.today).toEqual({ slug: FUO, title: 'Fever of unknown origin', part: 2 });
    expect(today).toMatchObject({ slug: FUO, minutes: (await states())[FUO]!.minutes });
    expect(h.parts.filter((p) => p.today).map((p) => p.number)).toEqual([2]);
    // Where she stands: the high-yield notes not started, in the order her plan reaches them (today's has its own strip).
    expect(h.stand.slugs).toEqual([CAP, IE, AKI]);
    expect(h.stand.first.map((n) => [n.slug, n.state, n.part, n.section, n.chapter.number, n.chapter.title])).toEqual([
      [CAP, 'new', 5, 2, 126, 'Pneumonia'],
      [IE, 'new', 5, 2, 128, 'Infective Endocarditis'],
      [AKI, 'new', 9, null, 310, 'Acute Kidney Injury'],
    ]);
  });

  it('a part lists its sections and EVERY chapter in book order: notes where there are some, the nearest note where there are none', async () => {
    const p = await part(5);
    expect(p).toMatchObject({ subject: { id: 'obgyn' }, own: true, book: { slug: book }, number: 5, title: 'Infectious Diseases', today: null });
    expect(p.counts).toEqual({ notes: 2, read: 0, highYield: 2, highYieldRead: 0, short: 2, shortRead: 0, shortHighYield: 2, shortHighYieldRead: 0, chapters: 117, chaptersWithNotes: 2 });
    expect(p.chapters.map((c) => c.number)).toEqual(chaptersOf(5));
    const printed = file.parts[4]!.sections!;
    expect(p.sections.map((s) => [s.number, s.title, s.from, s.to, s.counts.chapters])).toEqual(printed.map((s) => [s.number, s.title, s.chapters[0]!.number, s.chapters[s.chapters.length - 1]!.number, s.chapters.length]));
    expect(p.sections[1]).toMatchObject({ number: 2, title: 'Clinical Syndromes: Community-Acquired Infections', from: 126, to: 141, counts: { notes: 2, chaptersWithNotes: 2 } });
    const ch = Object.fromEntries(p.chapters.map((c) => [c.number, c]));
    expect(ch[126]).toMatchObject({ title: 'Pneumonia', section: 2, pages: { from: 1009, to: 1019 }, nearest: null });
    expect(ch[126]!.notes).toHaveLength(1);
    expect(ch[126]!.notes[0]).toMatchObject({ slug: CAP, title: 'Community-acquired pneumonia', state: 'new', minutes: 12, minutesLeft: null, checks: 1, highYield: true, aliases: ['CAP'], part: 5, section: 2, planWeek: 1, reviewedBy: 'Book Admin', metered: true });
    // She reads free and none of this run's notes is the taster: every row is metered (R1-186; the taster and a plan:
    // library-metered.integration).
    expect(p.chapters.flatMap((c) => c.notes).every((n) => n.metered)).toBe(true);
    // Ch 127 has no note and sits between two that do: the one before wins. Others take the nearest in their own part.
    expect(ch[127]).toMatchObject({ title: 'Lung Abscess', notes: [], nearest: { slug: CAP, title: 'Community-acquired pneumonia', chapter: 126, part: 5, minutes: 12 } });
    expect(ch[129]!.nearest).toMatchObject({ slug: IE, chapter: 128 });
    expect(ch[119]!.nearest).toMatchObject({ slug: CAP, chapter: 126, part: 5 });
    expect(ch[235]!.nearest).toMatchObject({ slug: IE, chapter: 128, part: 5 });
    // The part switcher: every part, with its notes and notes read.
    expect(p.parts.map((x) => x.number)).toEqual(Array.from({ length: 20 }, (_, n) => n + 1));
    expect(p.parts.filter((x) => x.notes).map((x) => [x.number, x.notes, x.read])).toEqual([[2, 1, 0], [5, 2, 0], [9, 1, 0]]);

    // A part with no sections; the part today's note is in; and the book's last chapter, which is open-ended.
    const kidney = await part(9);
    expect(kidney).toMatchObject({ title: 'Disorders of the Kidney and Urinary Tract', sections: [], counts: { notes: 1, chapters: 13 } });
    expect(kidney.chapters.find((c) => c.number === 310)).toMatchObject({ title: 'Acute Kidney Injury', section: null, pages: { from: 2296, to: 2308 }, notes: [{ slug: AKI }] });
    expect((await part(2)).today).toEqual({ slug: FUO, title: 'Fever of unknown origin', section: 2 });
    // A part with no note at all sends a doctor to the nearest note in the book.
    const last = (await part(20)).chapters.at(-1)!;
    expect(last).toMatchObject({ number: 492, pages: { from: 3851, to: null }, notes: [], nearest: { slug: AKI, chapter: 310, part: 9 } });
    expect((await part(1)).chapters[0]).toMatchObject({ number: 1, notes: [], nearest: { slug: FUO, chapter: 20, part: 2 } });
  });

  it('there is no part the book does not have, and a part is asked for by its plain number: anything else is not found', async () => {
    for (const path of ['own/parts/21', 'own/parts/0', 'own/parts/05', 'own/parts/five', 'own/parts/1.5', 'own/parts/-1', 'own/parts/1000', 'not-a-subject/parts/5']) {
      const r = await call('GET', `${L}/${path}`);
      expect([r.status, r.json.error.code], path).toEqual([404, 'NOT_FOUND']);
    }
  });

  it('the contents are the same for every doctor, named by their hash, and are what the one Find rule reads', async () => {
    const c = await contents();
    expect(c.hash).toBe((await home()).contentsHash);
    expect(c.hash).toBe(createHash('sha256').update(canonicalLibraryContents(c)).digest('hex'));
    expect([c.parts.length, c.parts.flatMap((p) => p.sections).length, c.chapters.length]).toEqual([20, 58, 492]);
    expect(c.notes).toEqual([
      { slug: FUO, title: 'Fever of unknown origin', chapter: 20, aliases: [], highYield: true, checks: 1 },
      { slug: CAP, title: 'Community-acquired pneumonia', chapter: 126, aliases: ['CAP'], highYield: true, checks: 1 },
      { slug: IE, title: 'Infective endocarditis', chapter: 128, aliases: [], highYield: true, checks: 1 },
      { slug: AKI, title: 'Acute kidney injury', chapter: 310, aliases: ['AKI', 'acute renal failure'], highYield: true, checks: 1 },
    ]);
    expect(c.chapters.find((x) => x.number === 361)).toMatchObject({ title: 'Sjögren’s Syndrome', part: 11, nearest: AKI });
    expect(c.chapters.at(-1)).toMatchObject({ number: 492, part: 20, section: null, pages: { from: 3851, to: null } });
    // A doctor who has not finished onboarding has none; another doctor reads the very same.
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 2, specialtyId: 'obgyn' }, other);
    await call('PUT', '/v1/path/profile', { dailyMinutes: 45, complete: true, timezone: 'Asia/Kolkata' }, other);
    expect(await contents(other)).toEqual(c);

    const found = (q: string) => findInLibrary(c, q);
    // Her note by its other name first; then the printed chapter that has the words and no note yet.
    expect(found('renal failure').rows).toEqual([{ kind: 'note', slug: AKI, chapter: 310, part: 9, also: 'acute renal failure', inChapter: false }, { kind: 'chapter', chapter: 313, part: 9 }]);
    expect(found('cap').rows[0]).toMatchObject({ kind: 'note', slug: CAP, also: 'CAP' });
    expect(found('sjogrens').rows).toEqual([{ kind: 'chapter', chapter: 361, part: 11 }]);
    expect(found('ch 128').rows).toEqual([{ kind: 'note', slug: IE, chapter: 128, part: 5, also: null, inChapter: false }]);
    expect(found('pneumonia').rows[0]).toMatchObject({ kind: 'note', slug: CAP });
    expect(found('p 2300')).toMatchObject({ kind: 'page', page: 2300, rows: [{ kind: 'note', slug: AKI, chapter: 310 }] });

    // The admin's tool reads the same route and runs the same rule: its card is these rows, in this order.
    const card = await tryFind({ q: 'renal failure' });
    expect(card.view.table!.rows).toEqual([
      ['Note', 'Ch 310', 'Acute kidney injury', 'Part 9', 'Also called acute renal failure'],
      ['Chapter, no note yet', 'Ch 313', 'Transplantation in the Treatment of Renal Failure', 'Part 9', 'Nearest note: Acute kidney injury'],
    ]);
    expect(card.data).toMatchObject({ contentsHash: c.hash });
    expect((await tryFind({ q: 'pneumonia', part: 9 })).view.title).toBe('Nothing found for “pneumonia”');
    expect((await tryFind({ q: 'pneumonia', subject: 'obgyn' })).view.table!.rows[0]).toEqual(['Note', 'Ch 126', 'Community-acquired pneumonia', 'Part 5', '—']);
  });

  it('her states move as she reads: part-way is Continue with the minutes left; finished is Read with her score; today moves on', async () => {
    expect(Object.fromEntries(Object.entries(await states()).map(([slug, s]) => [slug, s.state]))).toEqual({ [FUO]: 'today', [CAP]: 'new', [IE]: 'new', [AKI]: 'new' });
    // Well into the kidney note, past a block only a PG aspirant sees: she is measured over the blocks she sees.
    const blocks = fixture.blocks as Json[];
    const at = blocks.findIndex((b) => b.segments && !b.segments.includes('resident')) + 1;
    expect(at).toBeGreaterThan(0);
    await place(AKI, BLOCKS[at]!);
    const seen = blocks.filter((b) => !b.segments || b.segments.includes('resident'));
    const here = seen.indexOf(blocks[at]!);
    expect(here).toBe(at - 1);
    const sections = seen.flatMap((b, start) => (b.type === 'heading' && b.level === 1 ? [{ title: sectionName(b.text as string), minutes: (b.minutes as number | undefined) ?? null, start }] : []));
    const left = minutesOf(12, shareAhead(sections, here, seen.length));
    expect((await states())[AKI]).toEqual({ slug: AKI, state: 'continue', minutes: 12, minutesLeft: left, checksAnswered: 0, checksRight: 0 });
    expect((await home()).continue).toMatchObject({ slug: AKI, state: 'continue', minutesLeft: left, part: 9, section: null, chapter: { number: 310, title: 'Acute Kidney Injury' } });
    const { progress, stoppedAt } = (await home()).continue!;
    expect(stoppedAt).toBe(sections.filter((x) => x.start <= here).pop()?.title ?? null);
    expect(progress.map((x: Json) => x.title)).toEqual(sections.map((x) => x.title));
    expect(progress.map((x: Json) => x.read)).toEqual(sectionsRead(sections, here, seen.length));
    expect(progress.reduce((n: number, x: Json) => n + x.minutes, 0)).toBe(12);
    // Answers today's one check, reads to the end, finishes.
    expect((await call('POST', `/v1/learning/topics/${FUO}/attempts`, { attemptId: randomUUID(), questionId: 'q-definition', phase: 'note', chosen: 'B', confidence: 'sure' })).json.attempt.correct).toBe(true);
    await place(FUO, BLOCKS.at(-1)!);
    expect((await call('POST', `/v1/learning/topics/${FUO}/complete`, { readingSeconds: 12 * 60 })).status).toBe(200);

    const s = await states();
    expect(s[FUO]).toEqual({ slug: FUO, state: 'read', minutes: 12, minutesLeft: null, checksAnswered: 1, checksRight: 1 });
    expect(s[CAP]!.state).toBe('today');
    const h = await home();
    expect(h.counts).toMatchObject({ notes: 4, read: 1, highYield: 4, highYieldRead: 1 });
    expect(h.parts.filter((p) => p.counts.notes).map((p) => [p.number, p.counts.read, p.today])).toEqual([[2, 1, false], [5, 0, true], [9, 0, false]]);
    expect(h.today).toMatchObject({ slug: CAP, part: 5 });
    expect(h.continue).toMatchObject({ slug: AKI });
    // Not started and high yield: only the endocarditis note now (one is read, one is today's, one is part-read).
    expect(h.stand.slugs).toEqual([IE]);
    const p = await part(5);
    expect(p.today).toEqual({ slug: CAP, title: 'Community-acquired pneumonia', section: 2 });
    expect(p.parts.filter((x) => x.notes).map((x) => [x.number, x.notes, x.read])).toEqual([[2, 1, 1], [5, 2, 0], [9, 1, 0]]);
    const row = (await part(2)).chapters.find((c) => c.number === 20)!.notes[0]!;
    expect(row).toMatchObject({ slug: FUO, state: 'read', checks: 1, checksAnswered: 1, checksRight: 1, planWeek: null });

    // One number everywhere: Today, the Path's week and the earlier Library pair agree with these rows.
    const today = (await call('GET', '/v1/today')).json.today.session.topic as Json;
    expect(today).toMatchObject({ slug: CAP, minutes: s[CAP]!.minutes });
    const old = (await call('GET', '/v1/library')).json.library as Json;
    const oldNotes: Record<string, Json> = Object.fromEntries((old.parts as Json[]).flatMap((x) => x.notes as Json[]).map((n) => [n.slug, n]));
    expect(Object.fromEntries(Object.entries(oldNotes).map(([slug, n]) => [slug, [n.state, n.minutes, n.minutesLeft]]))).toEqual(Object.fromEntries(Object.entries(s).map(([slug, n]) => [slug, [n.state, n.minutes, n.minutesLeft]])));
  });

  it('another doctor sees the same book with none of this; one of another subject browses it with no today', async () => {
    const theirs = await home(other);
    expect(theirs.counts).toMatchObject({ notes: 4, read: 0 });
    expect(theirs).toMatchObject({ own: true, continue: null, today: { slug: FUO } });
    expect((await states(other))[FUO]).toMatchObject({ state: 'today', checksAnswered: 0 });
    // She moves to surgery, and opens this book by its subject.
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 2, specialtyId: 'general-surgery' }, other);
    const browsing = await home(other, 'obgyn');
    expect(browsing).toMatchObject({ subject: { id: 'obgyn' }, own: false, today: null, continue: null });
    expect(browsing.parts.every((p) => !p.today)).toBe(true);
    // No plan of hers reaches these notes: book order.
    expect(browsing.stand.slugs).toEqual([FUO, CAP, IE, AKI]);
    expect(Object.values(await states(other, 'obgyn')).map((n) => n.state)).toEqual(['new', 'new', 'new', 'new']);
    const p = await part(5, other, 'obgyn');
    expect(p).toMatchObject({ own: false, today: null });
    expect(p.chapters.flatMap((c) => c.notes).map((n) => [n.slug, n.state, n.planWeek])).toEqual([[CAP, 'new', null], [IE, 'new', null]]);
    expect((await contents(other, 'obgyn')).hash).toBe((await home()).contentsHash);
  });

  it('a note’s other name, once signed off, is found; and the contents take a new name so the app reads them again', async () => {
    const before = await contents();
    await publish(IE, 128, 'Infective endocarditis', { from: 1022, to: 1033 }, ['IE', 'bacterial endocarditis']);
    const h = await home();
    expect(h.contentsHash).not.toBe(before.hash);
    const c = await contents();
    expect(c.hash).toBe(h.contentsHash);
    expect(c.notes.find((n) => n.slug === IE)!.aliases).toEqual(['IE', 'bacterial endocarditis']);
    expect(findInLibrary(c, 'bacterial endo').rows).toEqual([{ kind: 'note', slug: IE, chapter: 128, part: 5, also: 'bacterial endocarditis', inChapter: false }]);
    // Nothing else moved: with the alias taken away again, the name is the one before.
    await publish(IE, 128, 'Infective endocarditis', { from: 1022, to: 1033 });
    expect((await contents()).hash).toBe(before.hash);
    // The chapter's printed name is no "other name": Find reads it already (and would word the row wrongly).
    const d = structuredClone(fixture);
    Object.assign(d.topic, { slug: IE, title: 'Endocarditis in adults', book, chapter: 128, aliases: ['IE', 'infective endocarditis'] });
    d.source.pages = { from: 1022, to: 1033 };
    const checked = await call('POST', `${A}/validate`, d, admin);
    expect(checked.json).toMatchObject({ valid: false, issues: [{ path: 'topic.aliases.1', message: '"infective endocarditis" is the printed name of chapter 128; Find reads it already, so leave it out' }] });
    expect((await call('POST', `${A}/import`, d, admin)).status).toBe(400);
  });

  it('a withdrawn note leaves every list: the counts, its chapter’s rows (which now name the nearest note) and Find', async () => {
    expect((await call('POST', `${A}/topics/${IE}/withdraw`, { reason: 'Under revision.' }, admin)).status).toBe(200);
    const h = await home();
    expect(h.counts).toMatchObject({ notes: 3, chaptersWithNotes: 3 });
    expect(h.stand.slugs).toEqual([]);
    const ch = (await part(5)).chapters.find((c) => c.number === 128)!;
    expect(ch).toMatchObject({ notes: [], nearest: { slug: CAP, chapter: 126 } });
    const c = await contents();
    expect(c.notes.map((n) => n.slug)).toEqual([FUO, CAP, AKI]);
    expect(findInLibrary(c, 'endocarditis').rows).toEqual([{ kind: 'chapter', chapter: 128, part: 5 }]);
    expect(Object.keys(await states())).toEqual([FUO, CAP, AKI]);
  });
});
