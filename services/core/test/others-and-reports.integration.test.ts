import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { NOTE_REPORTS_PER_DAY, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
// Prefixes whose every number is a mobile: others are refused at some times of day.
const adminPhone = `+9190${run}`;
const doctorPhone = `+9191${run}`;
const otherPhone = `+9194${run}`;
const book = `others-book-${run}`;
const slug = `others-topic-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const A = '/v1/admin/content';
const L = `/v1/learning/topics/${slug}`;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let phone = ''; // the doctor's first device
let other = '';

const call = async (method: Method, path: string, body?: unknown, token = phone) => {
  const res = await app.getHttpAdapter().getInstance().inject({
    method,
    url: path,
    payload: body as object | undefined,
    headers: token ? { authorization: `Bearer ${token}` } : {},
  });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const answer = (b: Json, token = phone) => call('POST', `${L}/attempts`, { attemptId: randomUUID(), ...b }, token);
/** Publishes the fixture again as a new version, changed by `edit`. */
const republish = async (edit: (d: Json) => void, extra: Json = {}) => {
  const d = structuredClone(fixture);
  d.topic.slug = slug;
  d.topic.book = book;
  edit(d);
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status).toBe(200);
  const published = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Revised.', ...extra }, admin);
  expect(published.status).toBe(200);
};
beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  phone = await signIn(doctorPhone);
  other = await signIn(otherPhone);
  await call('PATCH', '/v1/me', { displayName: 'Others Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Sample Textbook', edition: '1e', shortLabel: 'SF1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

const state = async (token = phone) => (await call('GET', `${L}/state`, undefined, token)).json;
const RIGHT: Record<string, string> = Object.fromEntries((fixture.questions as Json[]).map((q) => [q.id, q.correct]));
/** Answers of `n` doctors who are not signed in here, straight into the table: one counted answer each. */
const others = async (n: number, chosen: string, year: number | null, questionId = 'q-definition') => {
  for (let i = 0; i < n; i++)
    await sql`insert into learning.attempts (id, doctor_id, topic_slug, topic_version, question_id, phase, chosen, confidence, correct, correct_option, counted, residency_year, answered_at)
      values (${randomUUID()}, ${randomUUID()}, ${slug}, 1, ${questionId}, 'note', ${chosen}, 'sure', ${chosen === RIGHT[questionId]}, ${RIGHT[questionId]!}, true, ${year}, now())`;
};
const shares = (o: Json) => Object.fromEntries(o.shares.map((s: Json) => [s.key, s.percent]));

describe('how others answered a question, and reporting an error (R1-271)', () => {
  it('a resident answers: with too few answers there is nothing to compare with', async () => {
    await republish(() => undefined);
    expect((await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 2, specialtyId: 'general-medicine' })).status).toBe(200);
    await others(28, 'B', 2);
    const r = await answer({ questionId: 'q-definition', phase: 'note', chosen: 'A', confidence: 'sure' });
    expect(r.status).toBe(200);
    expect(r.json).not.toHaveProperty('others');
    expect((await state()).others).toEqual({});
    expect((await sql`select residency_year from learning.attempts where topic_slug = ${slug} and chosen = 'A'`)[0]!.residency_year).toBe(2);
  });

  it('30 of their year: the year is shown; a doctor who is not a resident sees everyone', async () => {
    await others(1, 'C', 2);
    await others(30, 'D', 1);
    const mine = (await state()).others['q-definition'];
    expect(mine).toMatchObject({ group: 'year', year: 2, about: 30 });
    expect(shares(mine)).toEqual({ A: 4, B: 93, C: 3, D: 0 });
    const r = await answer({ questionId: 'q-definition', phase: 'note', chosen: 'B', confidence: 'sure' }, other);
    expect(r.json.others).toMatchObject({ group: 'all', year: null, about: 60 });
    expect(r.json.others.shares.reduce((n: number, s: Json) => n + s.percent, 0)).toBe(100);
  });

  it('counts a doctor once, by their earliest answer: the warm-up, not the note answer given after it was shown', async () => {
    await others(30, 'C', null, 'q-order');
    const warm = await answer({ questionId: 'q-order', phase: 'warmup', chosen: 'B', confidence: 'guess' });
    // A warm-up answer carries no numbers: the note asks the question again.
    expect(warm.json).not.toHaveProperty('others');
    expect((await state()).others).not.toHaveProperty('q-order');
    const note = await answer({ questionId: 'q-order', phase: 'note', chosen: 'A', confidence: 'sure' });
    expect(note.json.attempt.counted).toBe(true);
    expect(shares(note.json.others)).toEqual({ A: 0, B: 3, C: 97 });
    // Practice changes nothing either.
    expect(shares((await answer({ questionId: 'q-order', phase: 'note', chosen: 'A', confidence: 'sure' })).json.others)).toEqual({ A: 0, B: 3, C: 97 });
  });

  it('leaves out answers graded against another option', async () => {
    await sql`update learning.attempts set correct_option = 'B' where topic_slug = ${slug} and question_id = 'q-order' and chosen = 'C'`;
    expect((await state()).others).not.toHaveProperty('q-order');
  });

  const report = (b: Json, token = phone) => call('POST', '/v1/learning/reports', { id: randomUUID(), slug, version: 1, target: { kind: 'question', id: 'q-definition' }, what: 'fact', ...b }, token);
  const undo = (id: string, token = phone) => call('DELETE', `/v1/learning/reports/${id}`, undefined, token);

  it('a question is reported once per version, a retry is one report, and Undo takes it back', async () => {
    const id = randomUUID();
    expect((await report({ id, words: '  The figure is not the one in the book.  ' })).json).toEqual({ id, created: true });
    expect((await report({ id, words: 'It should be 21.' })).json).toEqual({ id, created: false });
    expect(await sql`select what, words from learning.note_reports where id = ${id}`).toEqual([{ what: 'fact', words: 'It should be 21.' }]);
    // From another device, under its own id: the same report, saying what she sent last.
    expect((await report({ what: 'answer' })).json).toEqual({ id, created: false });
    expect(await sql`select what, words from learning.note_reports where id = ${id}`).toEqual([{ what: 'answer', words: null }]);
    expect((await state()).reported).toEqual(['q-definition']);
    expect((await state(other)).reported).toEqual([]);
    // Another doctor can neither take the id nor undo the report.
    expect((await report({ id }, other)).json.error.code).toBe('CONFLICT');
    expect((await undo(id, other)).status).toBe(200);
    expect((await state()).reported).toEqual(['q-definition']);
    expect((await undo(id)).json).toEqual({ id });
    expect((await undo(id)).status).toBe(200);
    expect((await state()).reported).toEqual([]);
  });

  it('refuses what is not in the note, a version that is not out, and a marked answer on a block', async () => {
    expect((await report({ target: { kind: 'question', id: 'q-nowhere' } })).json.error.code).toBe('NOT_FOUND');
    expect((await report({ slug: `gone-${run}` })).json.error.code).toBe('NOT_FOUND');
    expect((await report({ version: 9 })).json.error.code).toBe('VALIDATION_FAILED');
    expect((await report({ target: { kind: 'block', id: 'b-trap' }, what: 'answer' })).status).toBe(400);
    expect((await report({ words: 'x'.repeat(501) })).status).toBe(400);
    expect((await report({}, '')).status).toBe(401);
  });

  it('a block is reported as often as the day allows; a reviewer reads them grouped, and no doctor is named', async () => {
    const block = { target: { kind: 'block', id: 'b-trap' } };
    const sent = await Promise.all(Array.from({ length: NOTE_REPORTS_PER_DAY + 2 }, (_, i) => report({ ...block, what: i ? 'fact' : 'outdated', words: `Point ${i % 2}` })));
    expect(sent.filter((r) => r.status === 200)).toHaveLength(NOTE_REPORTS_PER_DAY);
    expect(sent.filter((r) => r.json.error?.code === 'RATE_LIMITED')).toHaveLength(2);
    expect((await report({ ...block }, other)).json.created).toBe(true);
    expect((await call('GET', '/v1/admin/note-reports')).status).toBe(403);
    const { groups } = (await call('GET', '/v1/admin/note-reports?limit=200', undefined, admin)).json;
    const g = groups.find((x: Json) => x.topicSlug === slug);
    expect(g).toMatchObject({ topicVersion: 1, kind: 'block', targetId: 'b-trap', reports: NOTE_REPORTS_PER_DAY + 1, doctors: 2 });
    expect([...g.words].sort()).toEqual(['Point 0', 'Point 1']);
    expect(JSON.stringify(g)).not.toMatch(/doctorId|phone/);
  });
});
