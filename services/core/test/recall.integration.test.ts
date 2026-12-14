import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { readingDate } from '../src/modules/learning/domain/recall';
import { RecallService } from '../src/modules/learning/service/recall.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91983${run.slice(1)}`;
const doctorPhone = `+91982${run.slice(1)}`;
const otherPhone = `+91981${run.slice(1)}`;
const book = `recall-book-${run}`;
const slug = `recall-topic-${run}`;
const second = `recall-next-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8'), (k, v) => (k === 'segments' && typeof v[0] === 'string' ? undefined : v)) as Json; // every block for every depth: this doctor is a resident (cards at a depth: depth-rule.integration.test.ts)
const A = '/v1/admin/content';
const L = `/v1/learning/topics/${slug}`;

let app: NestFastifyApplication;
let withRecall: NestFastifyApplication; // the same API with RECALL_IN_TODAY on (said outright; it is also the default)
let noRecall: NestFastifyApplication; // the same API with RECALL_IN_TODAY switched off
let perOne: NestFastifyApplication; // the same API with one card a day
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
const reportsMade = (n: number) => // reports of other cards made today, written directly
  Promise.all(Array.from({ length: n }, (_, i) => sql`insert into learning.card_reports (doctor_id, card_id, topic_slug, topic_version, source_kind, source_id) values (${doctorId}, ${randomUUID()}, ${slug}, 1, 'block', ${`b-${i}`})`));
let session = '';
let cardOf: Record<string, string> = {}; // "kind:id" → card id
let forgotId = '';

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] });
  withRecall = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone], RECALL_IN_TODAY: true });
  noRecall = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone], RECALL_IN_TODAY: false });
  perOne = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone], RECALL_CARDS_PER_DAY: 1 });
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
  await noRecall?.close();
  await perOne?.close();
  await sql?.end();
});

describe('a doctor’s cards are made without effort, and each day starts with a short recall', () => {
  it('recall and cards need a signed-in doctor', async () => {
    expect((await call('GET', '/v1/recall/today', undefined, '')).status).toBe(401);
    expect((await call('POST', '/v1/recall/answers', {}, '')).status).toBe(401);
    expect((await call('GET', '/v1/cards/count', undefined, '')).status).toBe(401);
  });

  it('1. before any card there is nothing to recall, and no session is opened', async () => {
    expect(await recall()).toEqual({ sessionId: null, date: today(), cards: [], total: 0, answered: 0, rated: [], minutes: 0 });
    expect((await call('GET', '/v1/cards/count')).json).toEqual({ total: 0, dueToday: 0 });
  });

  it('2. a warm-up guess that misses, and a quick check answered wrong and Sure, each make a card at once; the missed warm-up comes back after its block (L9)', async () => {
    const warm = await call('POST', `${L}/attempts`, { attemptId: randomUUID(), questionId: 'q-order', phase: 'warmup', chosen: 'B', confidence: 'guess' });
    expect(warm.json.attempt).toMatchObject({ correct: false, counted: true });
    expect((await call('GET', `${L}/state`)).json.warmupReturns).toEqual([{ questionId: 'q-order', returnAfterBlockId: 'b-pearl', inNoteBlockId: 'b-case' }]);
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
    expect((await call('GET', '/v1/today', undefined, doctor, withRecall)).json.today.recall).toEqual({ cards: 5, minutes: 2, answered: 0 });
    expect(shown.minutes).toBe(shown.topic.minutes + 2);
    expect((await call('GET', '/v1/today')).json.today.session.recall).toEqual({ cards: 5, minutes: 2 }); // on by default
    expect((await call('GET', '/v1/today', undefined, doctor, noRecall)).json.today.session.recall).toBeNull(); // switched off: Today has no recall step
    const r = await recall();
    expect(sources(r.cards)).toEqual(['question:q-definition', 'question:q-order', 'card:c-pearl', 'card:c-mnemonic', 'block:b-trap']);
    expect(r.cards.map((c: Json) => c.origin)).toEqual(['sureWrong', 'missed', 'note', 'note', 'note']);
    expect(r).toMatchObject({ date: today(), total: 5, answered: 0, rated: [], minutes: 2 });
    expect(r.cards[0]).toMatchObject({ topicSlug: slug, blockType: null, youPicked: { option: 'A', sure: true } });
    expect(r.cards[0].back[0]).toEqual({ text: 'B. ', bold: true });
    expect(r.cards[4]).toMatchObject({ blockType: 'trap', youPicked: null });
    expect(r.cards.map((c: Json) => c.gotItInDays)).toEqual([3, 3, 3, 3, 3]); // new cards: "Got it · in 3 days"
    const again = await recall();
    expect(again.sessionId).toBe(r.sessionId);
    expect(sources(again.cards)).toEqual(sources(r.cards));
    session = r.sessionId;
    cardOf = Object.fromEntries(r.cards.map((c: Json) => [`${c.source.kind}:${c.source.id}`, c.id]));
  });

  it('6. forgot sends the card to the end of today’s recall (re-queued at most twice); got it then moves it three days out; the app route records the app channel only', async () => {
    forgotId = randomUUID();
    const forgot = await rate({ sessionId: session, cardId: cardOf['question:q-definition'], rating: 'forgot', answerId: forgotId });
    expect(forgot.json).toMatchObject({ answer: { rating: 'forgot', channel: 'app' }, dueOn: today(), again: true, remaining: 5, recorded: true });
    const r = await recall();
    expect(sources(r.cards)).toEqual(['question:q-order', 'card:c-pearl', 'card:c-mnemonic', 'block:b-trap', 'question:q-definition']);
    expect(r).toMatchObject({ total: 6, answered: 1, rated: [{ answerId: forgotId, cardId: cardOf['question:q-definition'], rating: 'forgot' }] });
    // The app cannot claim another channel; left out, it is the app.
    expect((await rate({ sessionId: session, cardId: cardOf['question:q-definition'], rating: 'gotIt', channel: 'whatsapp' })).status).toBe(400);
    const gotId = randomUUID();
    const got = await call('POST', '/v1/recall/answers', { answerId: gotId, sessionId: session, cardId: cardOf['question:q-definition'], rating: 'gotIt' });
    expect(got.json).toMatchObject({ answer: { channel: 'app' }, dueOn: addDays(today(), 3), again: false, remaining: 4, recorded: true });
    // The session's ratings, oldest first: a screen opened now (a reload, another device) counts both on its done screen.
    expect((await recall()).rated).toEqual([
      { answerId: forgotId, cardId: cardOf['question:q-definition'], rating: 'forgot' },
      { answerId: gotId, cardId: cardOf['question:q-definition'], rating: 'gotIt' },
    ]);
    // Today keeps counting: four still to rate, two ratings given.
    expect((await call('GET', '/v1/today', undefined, doctor, withRecall)).json.today.recall).toEqual({ cards: 4, minutes: 2, answered: 2 });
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

  it('11. the doctor sets a card aside and takes it back: a suspended card is not asked, counted or rated', async () => {
    const id = cardOf['card:c-mnemonic']!;
    expect((await call('GET', '/v1/cards/count')).json).toEqual({ total: 5, dueToday: 3 });
    expect((await call('POST', `/v1/cards/${id}/suspend`)).json).toEqual({ id, suspended: true, dueOn: today() });
    const r = await recall();
    expect(sources(r.cards)).toEqual(['card:c-pearl', 'block:b-trap']);
    expect(r).toMatchObject({ total: 5, answered: 3, minutes: 1 });
    expect((await call('GET', '/v1/cards/count')).json).toEqual({ total: 5, dueToday: 2 });
    const held = await rate({ sessionId: session, cardId: id, rating: 'gotIt' });
    expect([held.status, held.json.error.code]).toEqual([409, 'CARD_HELD_BACK']);
    expect((await rate({ sessionId: session, cardId: cardOf['card:c-pearl'], rating: 'gotIt' })).json).toMatchObject({ remaining: 1 });
    // Only the owner, only a card.
    expect((await call('POST', `/v1/cards/${id}/suspend`, undefined, other)).status).toBe(404);
    expect((await call('POST', '/v1/cards/not-a-card/suspend')).status).toBe(404);
    expect((await call('POST', `/v1/cards/${id}/unsuspend`)).json).toEqual({ id, suspended: false, dueOn: today() });
    expect(sources((await recall()).cards)).toEqual(['card:c-mnemonic', 'block:b-trap']);
  });

  it('12. a withdrawn topic holds its cards back until a new version is signed off: not shown, counted, planned or rated; none is lost', async () => {
    expect((await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'Test over.' }, admin)).status).toBe(200);
    expect(await recall()).toMatchObject({ sessionId: session, cards: [], total: 4, answered: 4, minutes: 0 });
    const t = (await call('GET', '/v1/today', undefined, doctor, withRecall)).json.today;
    expect(t.session?.recall ?? null).toBeNull();
    expect(t.recall).toEqual({ cards: 0, minutes: 0, answered: 4 }); // done for today: nothing askable left
    expect((await call('GET', '/v1/cards/count')).json).toEqual({ total: 5, dueToday: 0 });
    const held = await rate({ sessionId: session, cardId: cardOf['card:c-mnemonic'], rating: 'gotIt' });
    expect([held.status, held.json.error.code]).toEqual([409, 'CARD_HELD_BACK']);
  });

  it('13. held-back cards never starve recall: a live topic’s card is picked past them, even at one card a day', async () => {
    const S = `/v1/learning/topics/${second}`;
    expect((await call('PUT', `${S}/position`, { blockId: 'b-algorithm', at: new Date().toISOString(), sentAt: new Date().toISOString() })).status).toBe(200);
    expect((await call('POST', `${S}/complete`, {})).status).toBe(200);
    // Every card due today: five of the withdrawn topic, stronger or older, stand before the live one.
    await sql`update learning.cards set due_on = ${today()} where doctor_id = ${doctorId}`;
    await sql`delete from learning.recall_sessions where doctor_id = ${doctorId} and local_date = ${today()}`;
    const r = (await call('GET', '/v1/recall/today', undefined, doctor, perOne)).json;
    expect(r.cards.map((c: Json) => `${c.topicSlug} ${c.source.id}`)).toEqual([`${second} c-pearl`]);
  });

  it('14. a corrected answer key: a card whose pick is now right is retired; any other key change shows the card as made', async () => {
    await sql`delete from learning.recall_sessions where doctor_id = ${doctorId} and local_date = ${today()}`;
    await sql`update learning.cards set due_on = ${addDays(today(), 1)} where doctor_id = ${doctorId} and topic_slug = ${second} and source_id = 'b-trap'`;
    // A kept question keeps its key, so a key changes only by leaving the note and coming back under the same id.
    await publish(
      slug,
      (d) => {
        d.questions = [];
        d.warmup = [];
        d.blocks = d.blocks.filter((b: Json) => b.id !== 'q-definition-check');
        for (const st of d.blocks.find((b: Json) => b.id === 'b-case').steps) delete st.questionId;
      },
      { acceptRemovedBlockIds: ['q-definition-check'] },
    );
    await publish(slug, (d) => {
      const order = d.questions.find((q: Json) => q.id === 'q-order');
      order.correct = 'B'; // the doctor picked B
      order.explanation.whyYourPickFeltRight = { A: 'First feels natural.', C: 'Order can feel arbitrary.' };
      const def = d.questions.find((q: Json) => q.id === 'q-definition');
      def.stem = 'Reworded stem.';
      def.correct = 'C'; // the doctor picked A; the card was made against B
      def.explanation.whyYourPickFeltRight = { A: 'x', B: 'y', D: 'z' };
    });
    const r = await recall();
    expect(sources(r.cards)).toEqual(['question:q-definition', 'card:c-pearl', 'card:c-mnemonic', 'block:b-trap', 'card:c-pearl', 'card:c-mnemonic']);
    expect(r.cards[0]).toMatchObject({ front: [{ text: 'What is a fixture?' }], youPicked: { option: 'A', text: [{ text: 'Real content' }], sure: true } });
    expect(r.cards[0].back[0]).toEqual({ text: 'B. ', bold: true });
    const [o] = await sql`select retired_at from learning.cards where id = ${cardOf['question:q-order']!}`;
    expect(o!.retired_at).not.toBeNull();
    expect((await call('GET', '/v1/cards/count')).json).toEqual({ total: 7, dueToday: 6 });
    const held = await rate({ sessionId: r.sessionId, cardId: cardOf['question:q-order'], rating: 'gotIt' });
    expect([held.status, held.json.error.code]).toEqual([409, 'CARD_HELD_BACK']);
    session = r.sessionId;
  });

  it('15. a late rating of an earlier session changes nothing for a card waiting today or rated today; otherwise it is recorded, from any channel', async () => {
    const [trap] = await sql`select id from learning.cards where doctor_id = ${doctorId} and topic_slug = ${second} and source_id = 'b-trap'`;
    const qdef = cardOf['question:q-definition']!;
    const old = async (days: number, queue: string[]) =>
      (await sql`insert into learning.recall_sessions (doctor_id, local_date, queue) values (${doctorId}, ${addDays(today(), -days)}, ${sql.json(queue)}) returning id`)[0]!.id as string;
    const yesterday = await old(1, [qdef, trap!.id]);
    const late = await rate({ sessionId: yesterday, cardId: qdef, rating: 'gotIt' });
    expect(late.json).toMatchObject({ recorded: false, again: false, dueOn: today() });
    // A reply through the WhatsApp adapter (the service, as it will call it) for a card not in today's session.
    const svc = app.get(RecallService, { strict: false });
    const rec = await svc.answer(doctorId, { sessionId: yesterday, cardId: trap!.id, rating: 'forgot', answerId: randomUUID(), channel: 'whatsapp' });
    expect(rec).toMatchObject({ recorded: true, again: false, dueOn: today(), answer: { channel: 'whatsapp' } });
    const twoDaysAgo = await old(2, [trap!.id]);
    expect((await rate({ sessionId: twoDaysAgo, cardId: trap!.id, rating: 'gotIt' })).json).toMatchObject({ recorded: false, dueOn: today() });
    const [n] = await sql`select count(*)::int as n from learning.recall_answers where session_id in (${yesterday}, ${twoDaysAgo})`;
    expect(n!.n).toBe(1);
  });

  it('16. a card set aside leaves the session and its numbers, ratings included; taken back, it and its ratings return', async () => {
    const before = await recall();
    const first = before.cards[0];
    const forgot = await rate({ sessionId: before.sessionId, cardId: first.id, rating: 'forgot' });
    expect(forgot.json).toMatchObject({ again: true });
    const rated = await recall();
    expect(rated).toMatchObject({ total: before.total + 1, answered: before.answered + 1 });
    expect((await call('POST', `/v1/cards/${first.id}/suspend`)).status).toBe(200);
    const aside = await recall();
    expect(aside.cards.map((c: Json) => c.id)).not.toContain(first.id);
    expect(aside.rated.map((a: Json) => a.cardId)).not.toContain(first.id);
    expect(aside).toMatchObject({ answered: before.answered, total: before.total - 1 });
    expect((await call('POST', `/v1/cards/${first.id}/unsuspend`)).status).toBe(200);
    expect(await recall()).toMatchObject({ answered: rated.answered, total: rated.total, rated: rated.rated });
  });

  it('17. the doctor reports a card: recorded once with its source, only their own, the reason bounded, at most 20 new a day', async () => {
    const id = cardOf['card:c-pearl']!;
    const first = await call('POST', `/v1/cards/${id}/report`, { reason: 'The pearl says the opposite of the table.' });
    expect([first.status, first.json.cardId, first.json.created]).toEqual([200, id, true]);
    expect((await call('POST', `/v1/cards/${id}/report`, {})).json).toMatchObject({ id: first.json.id, created: false });
    const rows = await sql`select topic_slug, topic_version, shown, source_kind, source_id, reason from learning.card_reports where doctor_id = ${doctorId}`;
    // The LIVE version the doctor was shown (the topic was republished since the card was made), not the card's own.
    const [live] = await sql`select v.version from content.topics t join content.topic_versions v on v.id = t.live_version_id where t.slug = ${slug}`;
    const [made] = await sql`select topic_version from learning.cards where id = ${id}`;
    expect(live!.version).toBeGreaterThan(made!.topic_version as number);
    expect(rows.map((r) => [r.topic_slug, r.topic_version, r.shown, r.source_kind, r.source_id, r.reason])).toEqual([[slug, live!.version, 'live', 'card', 'c-pearl', 'The pearl says the opposite of the table.']]);
    expect((await call('POST', `/v1/cards/${id}/report`, {}, other)).status).toBe(404);
    expect((await call('POST', '/v1/cards/not-a-card/report', {})).status).toBe(404);
    expect((await call('POST', `/v1/cards/${cardOf['card:c-mnemonic']}/report`, { reason: 'x'.repeat(501) })).status).toBe(400);
    expect((await call('POST', `/v1/cards/${cardOf['card:c-mnemonic']}/report`, { verdict: 'wrong' })).status).toBe(400);
    expect((await call('POST', `/v1/cards/${id}/report`, {}, '')).status).toBe(401);
    // Nineteen more today (made directly): the 21st new report is refused; a repeat of one already made is not.
    await reportsMade(19);
    const limited = await call('POST', `/v1/cards/${cardOf['card:c-mnemonic']}/report`, {});
    expect([limited.status, limited.json.error.code]).toEqual([429, 'RATE_LIMITED']);
    expect((await call('POST', `/v1/cards/${id}/report`, {})).json).toMatchObject({ id: first.json.id, created: false });
    // Reporting changes nothing about the card.
    const [c] = await sql`select suspended_at, retired_at from learning.cards where id = ${id}`;
    expect(c).toMatchObject({ suspended_at: null, retired_at: null });
  });

  it('18. reports made at once never pass the daily limit together (one per-doctor lock)', async () => {
    await sql`delete from learning.card_reports where doctor_id = ${doctorId}`;
    await reportsMade(18);
    // Two left today; five cards reported at once: exactly two are recorded.
    const ids = (await sql`select id from learning.cards where doctor_id = ${doctorId} limit 5`).map((r) => r.id as string);
    const out = await Promise.all(ids.map((cardId) => call('POST', `/v1/cards/${cardId}/report`, {})));
    const [n] = await sql`select count(*)::int as n from learning.card_reports where doctor_id = ${doctorId}`;
    expect([out.filter((r) => r.status === 200).length, out.filter((r) => r.status === 429).length, n!.n]).toEqual([2, ids.length - 2, 20]);
  });

  it('19. after a republish the doctor can report the same card again; a reviewer reads reports grouped by source, naming no doctor', async () => {
    await sql`delete from learning.card_reports where doctor_id = ${doctorId}`;
    const [{ id }] = (await sql`select id from learning.cards where doctor_id = ${doctorId} and topic_slug = ${second} and source_id = 'c-pearl'`) as unknown as [{ id: string }];
    const made = [await call('POST', `/v1/cards/${id}/report`, { reason: 'Wrong number.' }), await call('POST', `/v1/cards/${id}/report`, {})];
    expect(made.map((m) => m.json.created)).toEqual([true, false]);
    await publish(second, (d) => ((d.topic.order = 2), (d.cards[0].back = 'Republished.')));
    expect((await call('POST', `/v1/cards/${id}/report`, { reason: 'Still wrong.' })).json).toMatchObject({ created: true });
    const list = await call('GET', '/v1/admin/card-reports?limit=10', undefined, admin);
    const mine = (list.json.groups as Json[]).filter((g) => g.topicSlug === second && g.sourceId === 'c-pearl');
    expect(mine.map((g) => [g.reports, g.doctors, g.reasons, g.shown])).toEqual([[1, 1, ['Still wrong.'], ['live']], [1, 1, ['Wrong number.'], ['live']]]);
    expect(mine[0]!.topicVersion).toBe(mine[1]!.topicVersion + 1);
    expect([JSON.stringify(list.json).includes(doctorId), JSON.stringify(list.json).includes(doctorPhone)]).toEqual([false, false]);
    const [one, zero] = [await call('GET', '/v1/admin/card-reports?limit=1', undefined, admin), await call('GET', '/v1/admin/card-reports?limit=0', undefined, admin)];
    expect([one.json.groups.length, zero.status]).toEqual([1, 400]);
    const refused = await call('GET', '/v1/admin/card-reports', undefined, doctor);
    expect([refused.status, refused.json.error.code, (await call('GET', '/v1/admin/card-reports', undefined, '')).status]).toEqual([403, 'FORBIDDEN', 401]);
  });

  it('20. Today\'s recall step leaves out the ratings of a card set aside, as recall does', async () => {
    const r = await recall();
    const step = async () => (await call('GET', '/v1/today', undefined, doctor, withRecall)).json.today.recall.answered as number;
    const before = await step();
    const ratedCard = (r.rated as Json[])[0]!.cardId as string;
    expect([before, (await call('POST', `/v1/cards/${ratedCard}/suspend`)).status]).toEqual([r.answered, 200]);
    const after = await step();
    expect([after, after < before]).toEqual([(await recall()).answered, true]);
    expect((await call('POST', `/v1/cards/${ratedCard}/unsuspend`)).status).toBe(200);
  });
});
