import { createHash, randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { type BookContentsFile, canonicalContents, findInLibrary, LibraryContents, LibraryHome, LibraryPart, LibraryStates, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { REVIEWED } from '../src/modules/content/service/reviewed-contents';
import { buildTestApp } from '../src/test-app';
import { pack, withoutPictures } from './fixtures/packs';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

/**
 * The Library at the size it is built for (R1-95): the whole of Harrison's 21e (492 chapters) with 500 live notes,
 * read by a doctor who has finished 200 of them and is part-way through 60.
 *
 * SCAFFOLDING, and said so: one real note (the kidney pack, 44 KB) is imported and signed off through the admin
 * routes; the other 499 are copies of that version row written by SQL, each with its own name, twelve other names
 * and chapter, and the doctor's finishes, places and answers are written by SQL too. A disposable database is the
 * only place this is allowed. What it buys: every list is as long, and every document as heavy, as the real thing,
 * in seconds. What it cannot say: anything about 500 DIFFERENT documents.
 *
 * It asserts the answers are right at this size, and records how long each read takes and how big its answer is.
 * The time bound is loose on purpose (a loaded CI runner is about ten times slower than a laptop): the numbers that
 * matter are the ones this prints, which the LEDGER row records.
 */
const NOTES = 500;
const READ = 200;
const PART_READ = 60;
const RUNS = 15;
const LOOSE_MS = 10_000;

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91965${run.slice(1)}`;
const doctorPhone = `+91964${run.slice(1)}`;
const book = `libscale-${run}`;
const seed = `ls-${run}-seed`;
const slugOf = (n: number) => `ls-${run}-${String(n).padStart(3, '0')}`;
const A = '/v1/admin/content';
const L = '/v1/library/subjects/own';
const file: BookContentsFile = { ...(JSON.parse(readFileSync(new URL('../../../content/medicine/harrisons-21e.contents.json', import.meta.url), 'utf8')) as BookContentsFile), slug: book };
const reviewed = new Map<string, string>([[book, createHash('sha256').update(canonicalContents(file)).digest('hex')]]);
const AKI = withoutPictures(pack('acute-kidney-injury'));

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let doctorId = '';

const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body?: unknown, token = doctor) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json, bytes: Buffer.byteLength(res.payload) };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
/** One read, `RUNS` times after two to warm up: the median, the 95th percentile and the answer's size. */
const timed = async (path: string) => {
  const ms: number[] = [];
  let bytes = 0;
  for (let n = 0; n < RUNS + 2; n++) {
    const from = performance.now();
    const r = await call('GET', path);
    if (n >= 2) ms.push(performance.now() - from);
    expect(r.status, `${path}: ${JSON.stringify(r.json).slice(0, 300)}`).toBe(200);
    bytes = r.bytes;
  }
  ms.sort((a, b) => a - b);
  return { p50: Math.round(ms[Math.floor(ms.length / 2)]!), p95: Math.round(ms[Math.ceil(ms.length * 0.95) - 1]!), kb: Math.round(bytes / 1024) };
};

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
  await call('PATCH', '/v1/me', { displayName: 'Scale Admin' }, admin);
  doctorId = (await call('PATCH', '/v1/me', { displayName: 'Dr Kavya' })).json.id as string;

  // The book, whole, through the admin's two-step import.
  expect((await call('PUT', `${A}/books/${book}`, { title: 'The whole book, full', edition: '21e', shortLabel: 'WBF', specialtyId: 'obgyn' }, admin)).status).toBe(200);
  const preview = await call('POST', `${A}/books/${book}/contents/preview`, file, admin);
  expect((await call('PUT', `${A}/books/${book}/contents`, { file, hash: preview.json.hash, base: preview.json.base }, admin)).status).toBe(200);

  // One real note, imported and signed off as every note is.
  const d = structuredClone(AKI);
  Object.assign(d.topic, { slug: seed, book });
  d.drafting.draftedAt = new Date().toISOString();
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json).slice(0, 400)).toBe(200);
  expect((await call('POST', `${A}/topics/${seed}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin)).status).toBe(200);

  // 499 copies of its version row, on three chapters in every five of the book, in book order, up to two a chapter.
  const chapters = await sql<{ id: string; number: number; title: string }[]>`select c.id, c.number, c.title from content.chapters c join content.books b on b.id = c.book_id where b.slug = ${book} order by c.number`;
  expect(chapters).toHaveLength(492);
  const lit = chapters.filter((c, at) => at % 5 < 3 && c.number !== 310);
  const copies = Array.from({ length: NOTES - 1 }, (_, n) => {
    const c = lit[n % lit.length]!;
    const nth = Math.floor(n / lit.length) + 1;
    return { slug: slugOf(n), chapter_id: c.id, sort_order: nth, title: `${c.title}: essentials ${nth}`, high_yield: n % 5 < 3, aliases: JSON.stringify(Array.from({ length: 12 }, (_, k) => `other name ${n} number ${k}`)) };
  });
  await sql`insert into content.topics ${sql(copies.map(({ slug, chapter_id, sort_order }) => ({ slug, chapter_id, sort_order })))}`;
  await sql`
    insert into content.topic_versions
    select (jsonb_populate_record(null::content.topic_versions, to_jsonb(s) || jsonb_build_object(
      'id', gen_random_uuid(), 'topic_id', t.id,
      'meta', s.meta || jsonb_build_object('slug', t.slug, 'title', x.title, 'highYield', x.high_yield, 'aliases', x.aliases::jsonb)))).*
    from content.topics t
    join (select * from jsonb_to_recordset(${sql.json(copies)}) as r(slug text, title text, high_yield boolean, aliases text)) x on x.slug = t.slug
    cross join (select v.* from content.topic_versions v join content.topics st on st.live_version_id = v.id where st.slug = ${seed}) s`;
  await sql`update content.topics t set live_version_id = v.id from content.topic_versions v where v.topic_id = t.id and t.slug like ${`ls-${run}-%`} and t.live_version_id is null`;

  // The doctor: onboarded now, with 200 notes finished over the last months (two checks answered in each) and 60 open part-way.
  await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' });
  await call('PUT', '/v1/path/profile', { dailyMinutes: 60, complete: true, timezone: 'Asia/Kolkata' });
  const day = 86_400_000;
  const finished = Array.from({ length: READ }, (_, n) => ({ doctor_id: doctorId, topic_slug: slugOf(n * 2), topic_version: 1, reading_seconds: 800, completed_at: new Date(Date.now() - (READ - n) * day) }));
  await sql`insert into learning.completions ${sql(finished)}`;
  const answers = finished.flatMap((f, n) =>
    [['q-aki-define', 'A', 'A'], ['q-aki-stage', n % 2 ? 'C' : 'B', 'C']].map(([question_id, chosen, correct_option]) => ({
      id: randomUUID(), doctor_id: doctorId, topic_slug: f.topic_slug, topic_version: 1, question_id, phase: 'note', chosen, confidence: 'sure', correct: chosen === correct_option, correct_option, counted: true, answered_at: f.completed_at,
    })),
  );
  await sql`insert into learning.attempts ${sql(answers as Json[])}`;
  const places = Array.from({ length: PART_READ }, (_, n) => ({ doctor_id: doctorId, topic_slug: slugOf(n * 2 + 1), block_id: 'b-aki-fena-trap', topic_version: 1, at: new Date(Date.now() - n * 60_000) }));
  await sql`insert into learning.positions ${sql(places)}`;
}, 120_000);

afterAll(async () => {
  // Leave no live Obstetrics note behind for the suites that follow in this database, and take the copies away
  // again: they are scaffolding no route wrote (the one real note stays, withdrawn).
  if (sql) {
    await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug like ${`ls-${run}-%`}`;
    // A Listen tick on this shared database may have scripted them (listen_scripts keeps its rows: no cascade).
    await sql`delete from content.listen_scripts where topic_id in (select id from content.topics where slug like ${`ls-${run}-%`} and slug <> ${seed})`;
    await sql`delete from content.topic_versions where topic_id in (select id from content.topics where slug like ${`ls-${run}-%`} and slug <> ${seed})`;
    await sql`delete from content.topics where slug like ${`ls-${run}-%`} and slug <> ${seed}`;
  }
  await app?.close();
  await sql?.end();
});

describe('the Library of a whole book with 500 live notes, for a doctor who has read 200 (R1-95)', () => {
  it('is right at this size: the counts, a 117-chapter part, the contents Find reads, and every note’s state', async () => {
    const h = LibraryHome.parse((await call('GET', `${L}/home`)).json.home);
    // Three copies in every five are high yield, and so is the real note.
    expect(h.counts).toMatchObject({ notes: NOTES, read: READ, chapters: 492, highYield: 301 });
    expect(h.counts.chaptersWithNotes).toBeGreaterThan(290);
    expect(h.parts).toHaveLength(20);
    expect(h.parts.reduce((sum, p) => sum + p.counts.notes, 0)).toBe(NOTES);
    expect(h.parts.reduce((sum, p) => sum + p.counts.read, 0)).toBe(READ);
    // Continue reading: the part-read note whose place was saved last. Where she stands: never more than three rows.
    // (It is also the first unread note of her path, so it is today's, and still says how much is left.)
    expect(h.continue).toMatchObject({ slug: slugOf(1), state: 'today' });
    expect(h.continue!.minutesLeft).toBeGreaterThan(0);
    expect(h.today).toMatchObject({ slug: slugOf(1), part: 1 });
    expect(h.stand.first).toHaveLength(3);
    expect(h.stand.slugs.length).toBeGreaterThan(100);

    const p = LibraryPart.parse((await call('GET', `${L}/parts/5`)).json.part);
    expect(p.chapters).toHaveLength(117);
    expect(p.sections).toHaveLength(19);
    expect(p.counts.notes).toBe(p.chapters.reduce((sum, c) => sum + c.notes.length, 0));
    // No dead end: every chapter with no note names a note to open instead.
    expect(p.chapters.filter((c) => !c.notes.length).every((c) => c.nearest !== null)).toBe(true);

    const c = LibraryContents.parse((await call('GET', `${L}/contents`)).json.contents);
    expect([c.chapters.length, c.notes.length, c.hash]).toEqual([492, NOTES, h.contentsHash]);
    expect(c.notes.filter((n) => n.aliases.length === 12)).toHaveLength(NOTES - 1);
    const found = findInLibrary(c, 'other name 250 number 7');
    expect(found.rows).toEqual([expect.objectContaining({ kind: 'note', slug: slugOf(250), also: 'other name 250 number 7' })]);

    const s = LibraryStates.parse((await call('GET', `${L}/states`)).json.states).notes;
    expect(s).toHaveLength(NOTES);
    const by = (state: string) => s.filter((n) => n.state === state).length;
    // Sixty are part-read: one of them is today's, the rest say Continue.
    expect([by('read'), by('today'), by('continue'), by('new')]).toEqual([READ, 1, PART_READ - 1, NOTES - READ - PART_READ]);
    expect(s.filter((n) => n.minutesLeft !== null)).toHaveLength(PART_READ);
    // A read note's score: two checks answered, both right in every other note.
    expect(s.find((n) => n.slug === slugOf(0))).toMatchObject({ state: 'read', checksAnswered: 2, checksRight: 1 });
    expect(s.find((n) => n.slug === slugOf(2))).toMatchObject({ state: 'read', checksAnswered: 2, checksRight: 2 });
    // The one number: Today's topic and minutes are the Library's.
    const today = (await call('GET', '/v1/today')).json.today.session.topic as Json;
    expect(today).toMatchObject({ slug: h.today!.slug, minutes: s.find((n) => n.slug === h.today!.slug)!.minutes });
  });

  it('answers each read in time, and says how long and how big', async () => {
    const reads = {
      home: await timed(`${L}/home`),
      'part 5 (117 chapters)': await timed(`${L}/parts/5`),
      contents: await timed(`${L}/contents`),
      states: await timed(`${L}/states`),
      today: await timed('/v1/today'),
      'path plan': await timed('/v1/path/plan'),
    };
    // The numbers the LEDGER row records (stderr, so they show beside the run's result).
    console.warn(`LIBRARY_SCALE ${NOTES} notes, ${READ} read, ${PART_READ} part-read: ${Object.entries(reads).map(([name, r]) => `${name} p50 ${r.p50} ms, p95 ${r.p95} ms, ${r.kb} KB`).join('; ')}`);
    for (const [name, r] of Object.entries(reads)) expect(r.p95, name).toBeLessThan(LOOSE_MS);
  }, 300_000);
});
