import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readingDate } from '../src/modules/learning/domain/recall';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '424242';
const run = String(Date.now()).slice(-8);
const adminPhone = `+9183${run}`;
const doctorPhone = `+9182${run}`;
const otherPhone = `+9181${run}`;
const book = `recall-book-${run}`;
const slug = `recall-topic-${run}`;
const second = `recall-next-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const A = '/v1/admin/content';
const L = `/v1/learning/topics/${slug}`;

let app: NestFastifyApplication;
let withRecall: NestFastifyApplication; // the same API with RECALL_IN_TODAY on
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let other = '';
let doctorId = '';

const call = async (method: Method, path: string, body?: unknown, token = doctor, on = app) => {
  const res = await on.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const publish = async (topicSlug: string, edit: (d: Json) => void = () => undefined, extra: Json = {}) => {
  const d = structuredClone(fixture);
  d.topic.slug = topicSlug;
  d.topic.book = book;
  edit(d);
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status).toBe(200);
  expect((await call('POST', `${A}/topics/${topicSlug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Signed off.', ...extra }, admin)).status).toBe(200);
};
const recall = async (token = doctor) => (await call('GET', '/v1/recall/today', undefined, token)).json;
const rate = (body: Json, token = doctor) => call('POST', '/v1/recall/answers', { answerId: randomUUID(), channel: 'app', ...body }, token);
const sources = (cards: Json[]) => cards.map((c) => `${c.source.kind}:${c.source.id}`);
const today = () => readingDate(new Date(), 'Asia/Kolkata');
let session = '';
let cardOf: Record<string, string> = {}; // "kind:id" → card id
let forgotId = '';

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, DEV_VERIFICATION_CODE: CODE, ADMIN_PHONES: [adminPhone] });
  withRecall = await buildTestApp({ DATABASE_URL: url, DEV_VERIFICATION_CODE: CODE, ADMIN_PHONES: [adminPhone], RECALL_IN_TODAY: true });
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  other = await signIn(otherPhone);
  doctorId = (await call('GET', '/v1/me')).json.id as string;
  await call('PATCH', '/v1/me', { displayName: 'Recall Admin' }, admin);
  // A specialty no other suite plans with, so this doctor's Today is planned over these two topics only.
  await call('PUT', `${A}/books/${book}`, { title: 'Recall Textbook', edition: '1e', shortLabel: 'RC1', specialtyId: 'obgyn' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin);
  await publish(slug);
  await publish(second, (d) => (d.topic.order = 2));
  await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' });
  expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' })).status).toBe(200);
});
afterAll(async () => {
  await app?.close();
  await withRecall?.close();
  await sql?.end();
});

describe('a doctor’s cards are made without effort, and each day starts with a short recall', () => {
  it('recall and cards need a signed-in doctor', async () => {
    expect((await call('GET', '/v1/recall/today', undefined, '')).status).toBe(401);
    expect((await call('POST', '/v1/recall/answers', {}, '')).status).toBe(401);
    expect((await call('GET', '/v1/cards/count', undefined, '')).status).toBe(401);
  });

  it('1. before any card there is nothing to recall, and no session is opened', async () => {
    expect(await recall()).toEqual({ sessionId: null, date: today(), cards: [], total: 0, answered: 0, minutes: 0 });
    expect((await call('GET', '/v1/cards/count')).json).toEqual({ total: 0, dueToday: 0 });
  });

  it('2. a warm-up guess that misses, and a quick check answered wrong and Sure, each make a card at once; the missed warm-up comes back after its block (L9)', async () => {
    const warm = await call('POST', `${L}/attempts`, { attemptId: randomUUID(), questionId: 'q-order', phase: 'warmup', chosen: 'B', confidence: 'guess' });
    expect(warm.json.attempt).toMatchObject({ correct: false, counted: true });
    expect((await call('GET', `${L}/state`)).json.warmupReturns).toEqual([{ questionId: 'q-order', returnAfterBlockId: 'b-pearl', inNoteBlockId: null }]);
    const attemptId = randomUUID();
    const sure = await call('POST', `${L}/attempts`, { attemptId, questionId: 'q-definition', phase: 'note', chosen: 'A', confidence: 'sure' });
    expect(sure.json.attempt).toMatchObject({ correct: false, counted: true });
    // A replay of the same answer makes nothing new.
    await call('POST', `${L}/attempts`, { attemptId, questionId: 'q-definition', phase: 'note', chosen: 'A', confidence: 'sure' });
    const rows = await sql`select source_kind, source_id, priority, picked, sure, due_on::text from learning.cards where doctor_id = ${doctorId} order by priority`;
    expect(rows.map((r) => [r.source_kind, r.source_id, r.priority, r.picked, r.sure, r.due_on])).toEqual([
      ['question', 'q-definition', 0, 'A', true, addDays(today(), 1)],
      ['question', 'q-order', 1, 'B', false, addDays(today(), 1)],
    ]);
    expect((await call('GET', '/v1/cards/count')).json).toEqual({ total: 2, dueToday: 0 });
  });

  it('3. finishing the topic makes its written cards and the trap no written card covers, once', async () => {
    expect((await call('PUT', `${L}/position`, { blockId: 'b-algorithm', at: new Date().toISOString(), sentAt: new Date().toISOString() })).status).toBe(200);
    expect((await call('POST', `${L}/complete`, {})).status).toBe(200);
    expect((await call('POST', `${L}/complete`, {})).status).toBe(200);
    const rows = await sql`select source_kind || ':' || source_id as s from learning.cards where doctor_id = ${doctorId} and priority = 3 order by created_at`;
    expect(rows.map((r) => r.s)).toEqual(['card:c-pearl', 'card:c-mnemonic', 'block:b-trap']);
    expect((await call('GET', '/v1/cards/count')).json).toEqual({ total: 5, dueToday: 0 });
  });

  it('4. new cards wait for the next reading day: nothing to recall today, and Today shows no recall step', async () => {
    expect((await recall()).cards).toEqual([]);
    expect((await call('GET', '/v1/today', undefined, doctor, withRecall)).json.today.session.recall).toBeNull();
  });

  it('5. the next day: the confident miss first, then the guess, then the note’s cards, in one stable session; Today leads with it only when switched on', async () => {
    await sql`update learning.cards set due_on = due_on - 1 where doctor_id = ${doctorId}`;
    expect((await call('GET', '/v1/cards/count')).json).toEqual({ total: 5, dueToday: 5 });
    const shown = (await call('GET', '/v1/today', undefined, doctor, withRecall)).json.today.session;
    expect(shown.recall).toEqual({ cards: 5, minutes: 2 });
    expect(shown.minutes).toBe(shown.topic.minutes + 2);
    expect((await call('GET', '/v1/today')).json.today.session.recall).toBeNull(); // RECALL_IN_TODAY off: the app is unchanged
    const r = await recall();
    expect(sources(r.cards)).toEqual(['question:q-definition', 'question:q-order', 'card:c-pearl', 'card:c-mnemonic', 'block:b-trap']);
    expect(r.cards.map((c: Json) => c.origin)).toEqual(['sureWrong', 'missed', 'note', 'note', 'note']);
    expect(r).toMatchObject({ date: today(), total: 5, answered: 0, minutes: 2 });
    expect(r.cards[0]).toMatchObject({ topicSlug: slug, blockType: null, youPicked: { option: 'A', sure: true } });
    expect(r.cards[0].back[0]).toEqual({ text: 'B. ', bold: true });
    expect(r.cards[4]).toMatchObject({ blockType: 'trap', youPicked: null });
    const again = await recall();
    expect(again.sessionId).toBe(r.sessionId);
    expect(sources(again.cards)).toEqual(sources(r.cards));
    session = r.sessionId;
    cardOf = Object.fromEntries(r.cards.map((c: Json) => [`${c.source.kind}:${c.source.id}`, c.id]));
  });

  it('6. forgot sends the card to the end of today’s recall; got it then moves it three days out', async () => {
    forgotId = randomUUID();
    const forgot = await rate({ sessionId: session, cardId: cardOf['question:q-definition'], rating: 'forgot', answerId: forgotId });
    expect(forgot.json).toMatchObject({ answer: { rating: 'forgot', channel: 'app' }, dueOn: today(), again: true, remaining: 5 });
    const r = await recall();
    expect(sources(r.cards)).toEqual(['question:q-order', 'card:c-pearl', 'card:c-mnemonic', 'block:b-trap', 'question:q-definition']);
    expect(r).toMatchObject({ total: 6, answered: 1 });
    const got = await rate({ sessionId: session, cardId: cardOf['question:q-definition'], rating: 'gotIt', channel: 'whatsapp' });
    expect(got.json).toMatchObject({ answer: { channel: 'whatsapp' }, dueOn: addDays(today(), 3), again: false, remaining: 4 });
  });

  it('7. a replayed answer id is recorded once; a reused id, or a card not waiting, is CONFLICT', async () => {
    const replay = await rate({ sessionId: session, cardId: cardOf['question:q-definition'], rating: 'forgot', answerId: forgotId });
    expect(replay.json).toMatchObject({ dueOn: today(), again: true });
    const [n] = await sql`select count(*)::int as n from learning.recall_answers where id = ${forgotId}`;
    expect(n!.n).toBe(1);
    const [c] = await sql`select reviews, step, due_on::text from learning.cards where id = ${cardOf['question:q-definition']!}`;
    expect(c).toMatchObject({ reviews: 2, step: 1, due_on: addDays(today(), 3) });
    expect((await rate({ sessionId: session, cardId: cardOf['question:q-definition'], rating: 'hard', answerId: forgotId })).json.error.code).toBe('CONFLICT');
    expect((await rate({ sessionId: session, cardId: cardOf['question:q-definition'], rating: 'hard' })).json.error.code).toBe('CONFLICT');
    expect((await rate({ sessionId: session, cardId: cardOf['question:q-definition'], rating: 'meh' })).status).toBe(400);
  });

  it('8. another doctor sees none of these cards and cannot rate them (404)', async () => {
    expect((await recall(other)).cards).toEqual([]);
    expect((await call('GET', '/v1/cards/count', undefined, other)).json).toEqual({ total: 0, dueToday: 0 });
    expect((await rate({ sessionId: session, cardId: cardOf['question:q-order'], rating: 'gotIt' }, other)).status).toBe(404);
    expect((await rate({ sessionId: randomUUID(), cardId: cardOf['question:q-order'], rating: 'gotIt' })).status).toBe(404);
  });

  it('9. recall is free: rating cards never touches the meter', async () => {
    const before = (await call('GET', '/v1/meter')).json.meter;
    expect((await rate({ sessionId: session, cardId: cardOf['question:q-order'], rating: 'hard' })).json).toMatchObject({ dueOn: addDays(today(), 1), again: false, remaining: 3 });
    await recall();
    const after = (await call('GET', '/v1/meter')).json.meter;
    expect(after.usedSeconds).toBe(before.usedSeconds);
    const [beats] = await sql`select count(*)::int as n from billing.meter_beats where doctor_id = ${doctorId}`;
    expect(beats!.n).toBe(0);
  });

  it('10. a republished topic keeps its cards, and a correction reaches the card made from it', async () => {
    await publish(slug, (d) => {
      d.cards[0].back = 'The first block, always.';
      d.blocks.find((b: Json) => b.id === 'b-trap').content = 'Corrected trap.';
    });
    const r = await recall();
    expect(sources(r.cards)).toEqual(['card:c-pearl', 'card:c-mnemonic', 'block:b-trap']);
    expect(r.cards[0].back).toEqual([{ text: 'The first block, always.' }]);
    expect(r.cards[2].back).toEqual([{ text: 'Corrected trap.' }]);
    expect((await call('GET', '/v1/cards/count')).json.total).toBe(5);
  });

  it('11. a withdrawn topic holds its cards back until a new version is signed off; none is lost', async () => {
    expect((await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'Test over.' }, admin)).status).toBe(200);
    expect((await recall()).cards).toEqual([]);
    expect((await call('GET', '/v1/cards/count')).json.total).toBe(5);
    expect((await rate({ sessionId: session, cardId: cardOf['card:c-pearl'], rating: 'gotIt' })).json.dueOn).toBe(addDays(today(), 3));
  });
});
