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

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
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
/** A position save as the app sends it: `sentAt` is the device's clock now, shifted by `skew` ms for a wrong clock. */
const put = (blockId: string, at: Date, token = phone, skew = 0) =>
  call('PUT', `${L}/position`, { blockId, at: at.toISOString(), sentAt: new Date(Date.now() + skew).toISOString() }, token);
const near = (iso: string, t: number) => Math.abs(new Date(iso).getTime() - t) < 2000;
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
let wrongDefinition = ''; // the attempt id of the counted, wrong in-note answer to q-definition (step 4)

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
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
    expect((await put('h-what', new Date(), '')).status).toBe(401);
    expect((await call('POST', `${L}/attempts`, {}, '')).status).toBe(401);
    expect((await call('GET', '/v1/learning/topics/no-such-topic/state')).status).toBe(404);
    expect((await call('GET', '/v1/learning/topics/Not_A_Slug/state')).status).toBe(404);
  });

  it('1. opens the topic: the note, and a fresh state with no place, no answers and no marks', async () => {
    const topic = await call('GET', `/v1/topics/${slug}`);
    expect(topic.json.warmup).toEqual(['q-order']);
    expect((await call('GET', `${L}/state`)).json).toEqual({ slug, version: 1, position: null, attempts: [], marks: [], misses: {}, completedAt: null, furthestBlockId: null, warmupReturns: [], lessons: [], listening: null, others: {}, reported: [] });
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
    const at = Date.now() - 60_000;
    const r = await put('b-kinds', new Date(at));
    expect(r.json.position).toMatchObject({ blockId: 'b-kinds', version: 1 });
    expect(near(r.json.position.at, at)).toBe(true);
    expect((await put('b-nowhere', new Date(at))).json.error).toMatchObject({ code: 'VALIDATION_FAILED', issues: [{ path: 'blockId' }] });
    // The device's own clock as it sends is required: without it a skewed device cannot be put on the server's clock.
    expect((await call('PUT', `${L}/position`, { blockId: 'b-kinds', at: new Date(at).toISOString() })).status).toBe(400);
  });

  it('4. answers the in-note question sure and wrong: the verdict is the server\'s, and a retry of the same answer is the same answer', async () => {
    const attemptId = randomUUID();
    wrongDefinition = attemptId;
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
    const newer = (await put('b-summary', new Date(), tablet)).json.position;
    expect(newer.blockId).toBe('b-summary');
    // The phone's slow save from before arrives late: the tablet's newer place stands.
    const late = await put('b-trap', new Date(Date.now() - 30_000));
    expect(late.json.position).toEqual(newer);
    // A device clock an hour fast is put back on the server's, so it cannot pin a place for good.
    const hour = 3_600_000;
    const future = await put('b-case', new Date(Date.now() + hour), phone, hour);
    expect(new Date(future.json.position.at).getTime()).toBeLessThanOrEqual(Date.now());
    expect((await call('GET', `${L}/state`)).json.position.blockId).toBe('b-case');
  });

  it('7. a tablet whose clock is 20 minutes slow still wins when it saved later in real time', async () => {
    const slow = -20 * 60_000;
    const phoneSave = (await put('b-india', new Date())).json.position;
    expect(phoneSave.blockId).toBe('b-india');
    await new Promise((r) => setTimeout(r, 20));
    // The tablet saw b-cycle just now, by its clock 20 minutes ago.
    const tabletSave = await put('b-cycle', new Date(Date.now() + slow), tablet, slow);
    expect(tabletSave.json.position.blockId).toBe('b-cycle');
    expect(new Date(tabletSave.json.position.at).getTime()).toBeGreaterThan(new Date(phoneSave.at).getTime());
    // And its save from before the phone's, by the same slow clock, still loses.
    const stale = await put('b-steps', new Date(Date.now() + slow - 60_000), tablet, slow);
    expect(stale.json.position.blockId).toBe('b-cycle');
    expect((await call('GET', `${L}/state`)).json.position.blockId).toBe('b-cycle');
  });

  it('8. a republish that keeps the questions keeps the answers: marks, the warm-up done and the quick checks answered', async () => {
    const before = (await call('GET', `${L}/state`)).json;
    await republish((d) => (d.topic.title = `${d.topic.title} (revised)`));
    const after = (await call('GET', `${L}/state`)).json;
    expect(after.version).toBe(2);
    expect(after.marks).toEqual(before.marks);
    expect(after.attempts).toEqual(before.attempts);
    expect(after.attempts.some((a: Json) => a.phase === 'warmup' && a.questionId === 'q-order')).toBe(true);
    expect(after.position.blockId).toBe('b-cycle');
    // The warm-up question answered in version 1 is practice in version 2: it is not counted twice.
    const again = await answer({ questionId: 'q-order', phase: 'warmup', chosen: 'A', confidence: 'sure' });
    expect(again.json).toMatchObject({ attempt: { counted: false, correct: true } });
    expect(again.json.marks).toEqual(before.marks);
  });

  it('9. a question that leaves the note takes its marks with it, and replaying an answer to it gets the answer it was given', async () => {
    await republish(
      (d) => {
        d.blocks = d.blocks.filter((b: Json) => b.id !== 'q-definition-check');
        d.questions = d.questions.filter((q: Json) => q.id !== 'q-definition');
      },
      { acceptRemovedBlockIds: ['q-definition-check'] },
    );
    const s = (await call('GET', `${L}/state`)).json;
    expect(s.version).toBe(3);
    expect(s.attempts.map((a: Json) => `${a.phase}:${a.questionId}`).sort()).toEqual(['note:q-order', 'warmup:q-order']);
    expect(s.marks).toEqual([{ blockId: 'b-pearl', mark: 'knew' }]);
    const replay = await call('POST', `${L}/attempts`, { attemptId: wrongDefinition, questionId: 'q-definition', phase: 'note', chosen: 'A', confidence: 'sure' });
    expect(replay.status).toBe(200);
    expect(replay.json).toMatchObject({ attempt: { questionId: 'q-definition', correct: false, counted: true }, correctOption: 'B' });
    // A new answer to it is refused: it is no longer in the note.
    expect((await answer({ questionId: 'q-definition', phase: 'note', chosen: 'B', confidence: 'sure' })).json.error.code).toBe('NOT_FOUND');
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
