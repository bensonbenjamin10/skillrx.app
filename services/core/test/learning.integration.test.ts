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
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '424242';
const run = String(Date.now()).slice(-8);
const adminPhone = `+9193${run}`;
const doctorPhone = `+9192${run}`;
const otherPhone = `+9191${run}`;
const book = `learn-book-${run}`;
const slug = `learn-topic-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const A = '/v1/admin/content';
const L = `/v1/learning/topics/${slug}`;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let phone = ''; // the doctor's first device
let tablet = ''; // the same doctor signed in on a second device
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

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, DEV_VERIFICATION_CODE: CODE, ADMIN_PHONES: [adminPhone] });
  admin = await signIn(adminPhone);
  phone = await signIn(doctorPhone);
  tablet = await signIn(doctorPhone);
  other = await signIn(otherPhone);
  await call('PATCH', '/v1/me', { displayName: 'Learning Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Sample Textbook', edition: '1e', shortLabel: 'SF1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a doctor reads a topic: warm-up, reading, an in-note question, the explanation, and the place kept across devices', () => {
  it('before the topic is signed off, learning has nothing to say about it', async () => {
    const d = structuredClone(fixture);
    d.topic.slug = slug;
    d.topic.book = book;
    const imported = await call('POST', `${A}/import`, d, admin);
    expect(imported.status).toBe(200);
    expect((await call('GET', `${L}/state`)).json.error.code).toBe('NOT_FOUND');
    expect((await answer({ questionId: 'q-order', phase: 'warmup', chosen: 'A', confidence: 'sure' })).status).toBe(404);
    const published = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Read it.' }, admin);
    expect(published.status).toBe(200);
  });

  it('every learning route needs a signed-in doctor; an unknown or malformed topic is NOT_FOUND', async () => {
    expect((await call('GET', `${L}/state`, undefined, '')).status).toBe(401);
    expect((await call('PUT', `${L}/position`, { blockId: 'h-what', at: new Date().toISOString() }, '')).status).toBe(401);
    expect((await call('POST', `${L}/attempts`, {}, '')).status).toBe(401);
    expect((await call('GET', '/v1/learning/topics/no-such-topic/state')).status).toBe(404);
    expect((await call('GET', '/v1/learning/topics/Not_A_Slug/state')).status).toBe(404);
  });

  it('1. opens the topic: the note, and a fresh state with no place, no answers and no marks', async () => {
    const topic = await call('GET', `/v1/topics/${slug}`);
    expect(topic.json.warmup).toEqual(['q-order']);
    expect((await call('GET', `${L}/state`)).json).toEqual({ slug, version: 1, position: null, attempts: [], marks: [], misses: {} });
  });

  it('2. warm-up: a guess that misses leaves only an amber dot beside the block that teaches it', async () => {
    const r = await answer({ questionId: 'q-order', phase: 'warmup', chosen: 'B', confidence: 'guess' });
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ attempt: { questionId: 'q-order', phase: 'warmup', chosen: 'B', confidence: 'guess', correct: false, counted: true }, correctOption: 'A', misses: 1 });
    expect(r.json.marks).toEqual([{ blockId: 'b-pearl', mark: 'missed' }]);
  });

  it('the server grades: a body carrying its own verdict is refused, and only real questions, options and warm-ups count', async () => {
    expect((await answer({ questionId: 'q-definition', phase: 'note', chosen: 'B', confidence: 'sure', correct: true })).status).toBe(400);
    expect((await answer({ questionId: 'q-missing', phase: 'note', chosen: 'A', confidence: 'sure' })).json.error.code).toBe('NOT_FOUND');
    expect((await answer({ questionId: 'q-definition', phase: 'warmup', chosen: 'A', confidence: 'sure' })).json.error.code).toBe('VALIDATION_FAILED');
    expect((await answer({ questionId: 'q-order', phase: 'note', chosen: 'E', confidence: 'sure' })).json.error.code).toBe('VALIDATION_FAILED');
    expect((await answer({ questionId: 'q-order', phase: 'note', chosen: 'A', confidence: 'maybe' })).status).toBe(400);
  });

  it('3. reads on: the phone saves where the doctor is', async () => {
    const at = new Date(Date.now() - 60_000).toISOString();
    const r = await call('PUT', `${L}/position`, { blockId: 'b-kinds', at });
    expect(r.json).toEqual({ position: { blockId: 'b-kinds', version: 1, at } });
    expect((await call('PUT', `${L}/position`, { blockId: 'b-nowhere', at })).json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'blockId' }] });
  });

  it('4. answers the in-note question sure and wrong: the verdict is the server\'s, and a retry of the same answer is the same answer', async () => {
    const attemptId = randomUUID();
    const body = { attemptId, questionId: 'q-definition', phase: 'note', chosen: 'A', confidence: 'sure' };
    const first = await call('POST', `${L}/attempts`, body);
    expect(first.json).toMatchObject({ attempt: { correct: false, counted: true, confidence: 'sure' }, correctOption: 'B', misses: 1 });
    expect(first.json.marks).toEqual([
      { blockId: 'b-definition', mark: 'missed' },
      { blockId: 'b-pearl', mark: 'missed' },
    ]);
    const retry = await call('POST', `${L}/attempts`, body);
    expect(retry.json).toEqual(first.json);
    expect(Number((await sql`select count(*)::int as n from learning.attempts where id = ${attemptId}`)[0]!.n)).toBe(1);
    // The same id for a different answer is never adopted, nor is another doctor's id.
    expect((await call('POST', `${L}/attempts`, { ...body, chosen: 'B' })).json.error.code).toBe('CONFLICT');
    expect((await call('POST', `${L}/attempts`, body, other)).json.error.code).toBe('CONFLICT');
  });

  it('5. the explanation travels with the note; a second answer is practice: it is recorded, counts no mark, and adds to the misses', async () => {
    const q = (await call('GET', `/v1/topics/${slug}`)).json.questions.find((x: Json) => x.id === 'q-definition');
    expect(q.explanation.whyYourPickFeltRight.A).toEqual([{ text: 'It looks like content.' }]);
    const practice = await answer({ questionId: 'q-definition', phase: 'note', chosen: 'C', confidence: 'guess' });
    expect(practice.json).toMatchObject({ attempt: { counted: false, correct: false }, misses: 2 });
    expect(practice.json.marks).toContainEqual({ blockId: 'b-definition', mark: 'missed' });
    const right = await answer({ questionId: 'q-order', phase: 'note', chosen: 'A', confidence: 'sure' });
    expect(right.json).toMatchObject({ attempt: { counted: true, correct: true }, correctOption: 'A' });
    expect(right.json.marks).toContainEqual({ blockId: 'b-pearl', mark: 'knew' }); // the latest counted answer on the block decides
  });

  it('6. on another device the doctor resumes where they were, with their answers and marks; an older save never moves them back', async () => {
    const s = (await call('GET', `${L}/state`, undefined, tablet)).json;
    expect(s.position.blockId).toBe('b-kinds');
    expect(s.attempts.map((a: Json) => `${a.phase}:${a.questionId}:${a.correct}`).sort()).toEqual(['note:q-definition:false', 'note:q-order:true', 'warmup:q-order:false']);
    expect(s.misses).toEqual({ 'q-definition': 2, 'q-order': 1 });
    const newer = new Date().toISOString();
    expect((await call('PUT', `${L}/position`, { blockId: 'b-summary', at: newer }, tablet)).json.position.blockId).toBe('b-summary');
    // The phone's slow save from before arrives late: the tablet's newer place stands.
    const late = await call('PUT', `${L}/position`, { blockId: 'b-trap', at: new Date(Date.now() - 30_000).toISOString() });
    expect(late.json.position).toMatchObject({ blockId: 'b-summary', at: newer });
    // A device clock in the future is brought back to the server's, so it cannot pin a place for good.
    const future = await call('PUT', `${L}/position`, { blockId: 'b-case', at: new Date(Date.now() + 3_600_000).toISOString() });
    expect(new Date(future.json.position.at).getTime()).toBeLessThanOrEqual(Date.now());
    expect((await call('GET', `${L}/state`)).json.position.blockId).toBe('b-case');
  });

  it('another doctor sees none of it; two answers sent at once make exactly one counted answer', async () => {
    expect((await call('GET', `${L}/state`, undefined, other)).json).toMatchObject({ position: null, attempts: [], marks: [] });
    const rs = await Promise.all(['A', 'B', 'C', 'A', 'B'].map((chosen) => answer({ questionId: 'q-order', phase: 'warmup', chosen, confidence: 'sure' }, other)));
    expect(rs.every((r) => r.status === 200)).toBe(true);
    expect(rs.filter((r) => r.json.attempt.counted)).toHaveLength(1);
    expect((await call('GET', `${L}/state`, undefined, other)).json.attempts).toHaveLength(1);
  });

  it('a withdrawn topic takes its learning state away with it (NOT_FOUND), as in the reader', async () => {
    expect((await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'Test over.' }, admin)).status).toBe(200);
    expect((await call('GET', `${L}/state`)).json.error.code).toBe('NOT_FOUND');
    expect((await answer({ questionId: 'q-order', phase: 'note', chosen: 'A', confidence: 'sure' })).status).toBe(404);
  });
});
