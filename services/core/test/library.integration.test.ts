import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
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
const adminPhone = `+91985${run.slice(1)}`;
const doctorPhone = `+91984${run.slice(1)}`;
const otherPhone = `+91983${run.slice(1)}`;
// The narrative reads an Obstetrics book, so other suites' Medicine and Surgery fixtures in the same database stay out of its map.
const book = `library-book-${run}`;
const pack = (name: string) => JSON.parse(readFileSync(new URL(`../../../content/medicine/${name}.json`, import.meta.url), 'utf8')) as Json;
const A = '/v1/admin/content';
const CAP = 'community-acquired-pneumonia';
const AKI = 'acute-kidney-injury';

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
/** Imports a real content pack topic into this run's book and signs it off. */
const publish = async (name: string) => {
  const d = pack(name);
  d.topic.book = book;
  d.drafting.draftedAt = new Date().toISOString(); // a new document each run, so a re-import is never "identical to live"
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  const published = await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Reviewed.' }, admin);
  expect(published.status, JSON.stringify(published.json)).toBe(200);
  return d;
};
const library = async (token = doctor, subject = '') => {
  const r = await call('GET', `/v1/library${subject ? `/${subject}` : ''}`, undefined, token);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return r.json.library as Json;
};
const notesOf = (l: Json): Record<string, Json> => Object.fromEntries((l.parts as Json[]).flatMap((p) => p.notes as Json[]).map((n) => [n.slug, n]));
const place = (slug: string, blockId: string, token = doctor) => call('PUT', `/v1/learning/topics/${slug}/position`, { blockId, at: new Date().toISOString(), sentAt: new Date().toISOString() }, token);
const answer = (slug: string, questionId: string, chosen: string) => call('POST', `/v1/learning/topics/${slug}/attempts`, { attemptId: randomUUID(), questionId, phase: 'note', chosen, confidence: 'sure' });

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  // Earlier runs' Obstetrics topics, and the two this run publishes, start withdrawn (a disposable database).
  await sql`update content.topics set live_version_id = null, withdrawn_at = now()
    where slug in (${CAP}, ${AKI})
       or chapter_id in (select c.id from content.chapters c join content.books b on b.id = c.book_id where b.specialty_id = 'obgyn')`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  other = await signIn(otherPhone);
  await call('PATCH', '/v1/me', { displayName: 'Library Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Obstetrics fixture book', edition: '1e', shortLabel: 'OB1', specialtyId: 'obgyn' }, admin);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a resident opens the Library: their book by its parts, and where they stand in each note', () => {
  it('needs a signed-in doctor, and has no Library before onboarding is finished', async () => {
    expect((await call('GET', '/v1/library', undefined, '')).status).toBe(401);
    expect((await call('GET', '/v1/library/obgyn', undefined, '')).status).toBe(401);
    expect(await library()).toBeNull();
  });

  it('an admin sets each chapter’s part of the book; a later save that leaves the part out keeps it, null clears it', async () => {
    const put = (n: number, body: Json) => call('PUT', `${A}/books/${book}/chapters/${n}`, body, admin);
    expect((await put(126, { title: 'Pneumonia', pages: { from: 1008, to: 1020 }, part: 'Infectious diseases' })).json).toMatchObject({ number: 126, part: 'Infectious diseases' });
    expect((await put(310, { title: 'Acute kidney injury', pages: { from: 2297, to: 2310 } })).json).toMatchObject({ number: 310, part: null });
    expect((await put(310, { title: 'Acute kidney injury', pages: { from: 2297, to: 2310 }, part: 'Kidney' })).json.part).toBe('Kidney');
    expect((await put(310, { title: 'Acute kidney injury', pages: { from: 2297, to: 2310 } })).json.part).toBe('Kidney');
    expect((await put(310, { title: 'Acute kidney injury', pages: { from: 2297, to: 2310 }, part: null })).json.part).toBeNull();
    expect((await put(310, { title: 'Acute kidney injury', pages: { from: 2297, to: 2310 }, part: '  ' })).status).toBe(400);
    expect((await put(310, { title: 'Acute kidney injury', pages: { from: 2297, to: 2310 }, part: 'Kidney' })).json.part).toBe('Kidney');
  });

  it('onboards an Obstetrics resident; with nothing published, the Library is honestly empty', async () => {
    await call('PATCH', '/v1/me', { displayName: 'Dr Meera' });
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' });
    await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' });
    const l = await library();
    expect(l).toMatchObject({ subject: { id: 'obgyn', name: 'Obstetrics & Gynaecology', textbook: 'Williams Obstetrics 26e' }, own: true, book: null, notes: 0, read: 0, continue: null, parts: [] });
    // Other suites may or may not have left Medicine notes live in this database; when they did, they are offered.
    if (l.elsewhere) expect(l.elsewhere).toMatchObject({ id: 'general-medicine', name: 'General Medicine' });
  });

  it('once notes are signed off: the book by its parts, in book order, the first note as today’s', async () => {
    await publish(AKI);
    await publish(CAP);
    const l = await library();
    expect(l).toMatchObject({ own: true, book: { slug: book, shortLabel: 'OB1' }, notes: 2, read: 0, continue: null, elsewhere: null });
    expect((l.parts as Json[]).map((p) => [p.title, p.read, (p.notes as Json[]).map((n) => n.slug)])).toEqual([['Infectious diseases', 0, [CAP]], ['Kidney', 0, [AKI]]]);
    const n = notesOf(l);
    expect(n[CAP]).toMatchObject({ state: 'today', chapter: { number: 126, title: 'Pneumonia', pages: { from: 1008, to: 1020 } }, minutesLeft: null, checks: 6, checksRight: 0, reviewedBy: 'Library Admin' });
    expect(n[AKI]).toMatchObject({ state: 'new', minutes: 14, minutesLeft: null, checks: 6, planWeek: 1 });
    expect(n[CAP]!.sections.length).toBeGreaterThan(2);
    expect(new Date(n[CAP]!.reviewedAt).getTime()).toBeGreaterThan(Date.now() - 60_000);
    // The same topic, the same minutes, as Today offers.
    const t = (await call('GET', '/v1/today')).json.today;
    expect(t.session.topic).toMatchObject({ slug: CAP, minutes: n[CAP]!.minutes });
  });

  it('opening a note is not starting it; reading on makes it Continue, with the minutes left', async () => {
    const d = pack(AKI);
    const ids = (d.blocks as Json[]).map((b) => b.id as string);
    await place(AKI, ids[0]!);
    expect(notesOf(await library())[AKI]).toMatchObject({ state: 'new', minutesLeft: null });
    const at = Math.floor(ids.length / 2);
    await place(AKI, ids[at]!);
    const l = await library();
    expect(notesOf(l)[AKI]).toMatchObject({ state: 'continue', minutes: 14, minutesLeft: Math.round(14 * (1 - at / ids.length)) });
    expect(l.continue).toBe(AKI);
  });

  it('answers two checks, reads to the end and finishes: Read, with the checks right, and the next note becomes today’s', async () => {
    expect((await answer(CAP, 'q-cap-severe', 'B')).json.attempt.correct).toBe(true);
    expect((await answer(CAP, 'q-cap-curb', 'A')).json.attempt.correct).toBe(false);
    await place(CAP, 'b-cap-summary');
    expect((await call('POST', `/v1/learning/topics/${CAP}/complete`, { readingSeconds: 13 * 60 })).status).toBe(200);
    const l = await library();
    expect(l).toMatchObject({ notes: 2, read: 1, continue: AKI });
    expect((l.parts as Json[]).map((p) => p.read)).toEqual([1, 0]);
    const n = notesOf(l);
    expect(n[CAP]).toMatchObject({ state: 'read', checksRight: 1, minutesLeft: null, planWeek: null });
    // Both notes fit the 30-minute day, so the part-read one is now today's, and still says how much is left.
    expect(n[AKI]!.state).toBe('today');
    expect(n[AKI]!.minutesLeft).toBeGreaterThan(0);
    // The same numbers as the first win's summary.
    expect((await call('GET', `/v1/learning/topics/${CAP}/summary`)).json.summary).toMatchObject({ checks: 6, checksRight: 1 });
  });

  it('another doctor sees the same book with none of this doctor’s state', async () => {
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 2, specialtyId: 'obgyn' }, other);
    await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' }, other);
    const l = await library(other);
    expect(l).toMatchObject({ notes: 2, read: 0, continue: null });
    expect(Object.values(notesOf(l)).map((n) => n.state).sort()).toEqual(['new', 'today']);
  });

  it('a doctor of another subject can browse this book: nothing in it is today’s; an unknown subject is not found', async () => {
    await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 2, specialtyId: 'general-surgery' }, other);
    const l = await library(other, 'obgyn');
    expect(l).toMatchObject({ subject: { id: 'obgyn' }, own: false, notes: 2 });
    expect(Object.values(notesOf(l)).map((n) => n.state)).toEqual(['new', 'new']);
    expect((await call('GET', '/v1/library/not-a-subject', undefined, other)).status).toBe(404);
  });

  it('a chapter with no part set sits in an untitled group, last', async () => {
    await call('PUT', `${A}/books/${book}/chapters/126`, { title: 'Pneumonia', pages: { from: 1008, to: 1020 }, part: null }, admin);
    expect(((await library()).parts as Json[]).map((p) => p.title)).toEqual(['Kidney', null]);
  });
});
