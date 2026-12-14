import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AI, type AiPort, type AiReply, type AiRequest } from '../src/modules/ai';
import { buildTestApp } from '../src/test-app';
import { CHECK_TIMEOUT_MS } from '../src/modules/learning/service/recall-rx.service';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip. Only the model is a fake (the AI port).
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

const CODE = '000000';
const run = String(Date.now()).slice(-8);
const adminPhone = `+91973${run.slice(1)}`;
const doctorPhone = `+91972${run.slice(1)}`;
const otherPhone = `+91971${run.slice(1)}`;
const book = `rx-book-${run}`;
const slug = `rx-topic-${run}`;
// This story's doctor is a resident and the sample note keeps one block for pg: here every block is for every depth (cards at a depth: depth-rule.integration.test.ts).
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8'), (k, v) => (k === 'segments' && typeof v[0] === 'string' ? undefined : v)) as Json;
const A = '/v1/admin/content';
const L = `/v1/learning/topics/${slug}`;

/** The model, faked: answers by purpose with whatever the step sets, and remembers what it was asked. */
const asked: AiRequest[] = [];
const replies: Record<string, unknown> = {};
const ok = (v: unknown): AiReply => ({ ok: true, text: JSON.stringify(v), model: 'fake-model', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } });
const fakeAi: AiPort = {
  embed: async () => ({ ok: false, code: 'AI_NOT_CONFIGURED' }),
  generate: async (r) => {
    asked.push(r);
    const v = replies[r.purpose];
    return typeof v === 'string' ? { ok: false, code: v as 'AI_TIMEOUT' } : ok(v);
  },
};
const calls = (purpose: string) => asked.filter((r) => r.purpose === purpose).length;

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let other = '';
let doctorId = '';
let session = '';
let cardOf: Record<string, string> = {};

const call = async (method: Method, path: string, body?: unknown, token = doctor) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  return (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const check = (cardId: string, body: Json = {}, token = doctor) => call('POST', `/v1/cards/${cardId}/check`, { checkId: randomUUID(), sessionId: session, answer: 'the stomach', ...body }, token);
const angle = (cardId: string, token = doctor) => call('POST', `/v1/cards/${cardId}/angle`, { sessionId: session }, token);

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] }, [{ token: AI, value: fakeAi }]);
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  other = await signIn(otherPhone);
  doctorId = (await call('GET', '/v1/me')).json.id as string;
  await call('PATCH', '/v1/me', { displayName: 'Rx Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Rx Textbook', edition: '1e', shortLabel: 'RX1', specialtyId: 'obgyn' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } }, admin);
  const d = structuredClone(fixture);
  d.topic.slug = slug;
  d.topic.book = book;
  const imported = await call('POST', `${A}/import`, d, admin);
  expect((await call('POST', `${A}/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Signed off.' }, admin)).status).toBe(200);
  await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'obgyn' });
  expect((await call('PUT', '/v1/path/profile', { dailyMinutes: 30, complete: true, timezone: 'Asia/Kolkata' })).status).toBe(200);
  // A guess that misses (q-order) and a Sure miss (q-definition) make cards; finishing the topic makes its written cards.
  await call('POST', `${L}/attempts`, { attemptId: randomUUID(), questionId: 'q-order', phase: 'warmup', chosen: 'B', confidence: 'guess' });
  await call('POST', `${L}/attempts`, { attemptId: randomUUID(), questionId: 'q-definition', phase: 'note', chosen: 'A', confidence: 'sure' });
  await call('PUT', `${L}/position`, { blockId: 'b-algorithm', at: new Date().toISOString(), sentAt: new Date().toISOString() });
  expect((await call('POST', `${L}/complete`, {})).status).toBe(200);
  await sql`update learning.cards set due_on = due_on - 1 where doctor_id = ${doctorId}`;
  const r = (await call('GET', '/v1/recall/today')).json;
  session = r.sessionId;
  cardOf = Object.fromEntries(r.cards.map((c: Json) => [`${c.source.kind}:${c.source.id}`, c.id]));
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('Rx in recall: a doctor types an answer, Rx checks it; the doctor still decides', () => {
  it('Rx in recall needs a signed-in doctor', async () => {
    expect((await call('POST', `/v1/cards/${randomUUID()}/check`, {}, '')).status).toBe(401);
    expect((await call('POST', `/v1/cards/${randomUUID()}/angle`, {}, '')).status).toBe(401);
    expect((await call('GET', `/v1/recall/sessions/${randomUUID()}/rx`, undefined, '')).status).toBe(401);
  });

  it('1. a wrong answer to a card the doctor once missed for sure: not yet, the page, a suggested Forgot, and why it slips for them', async () => {
    replies['recall.check'] = { verdict: 'notYet', line: 'Not quite: a fixture is fixed data.', whySlips: 'You keep naming the option you picked first.' };
    const checkId = randomUUID();
    const res = await check(cardOf['question:q-definition']!, { checkId });
    expect(res.status).toBe(200);
    expect(res.json).toEqual({
      checkId,
      check: { verdict: 'notYet', line: 'Not quite: a fixture is fixed data.', suggested: 'forgot', whySlips: 'You keep naming the option you picked first.', page: 'p.10' },
    });
    // Rx was given the card, its source block and the doctor's earlier pick (their history), the answer as JSON, and a short wait.
    const q = asked.at(-1)!;
    expect(q).toMatchObject({ timeoutMs: CHECK_TIMEOUT_MS, effort: 'low' });
    expect(q.prompt).toContain('Question: What is a fixture?');
    expect(q.prompt).toContain('Source passage (p.10):');
    expect(q.prompt).toMatch(/Earlier wrong answers \(JSON, newest first\): \["[^"]+"\]/);
    expect(q.prompt).toContain('The doctor\'s answer (JSON): "the stomach"');
    // The same check again (a retry) answers the same and asks Rx nothing.
    const before = calls('recall.check');
    expect((await check(cardOf['question:q-definition']!, { checkId })).json).toEqual(res.json);
    expect(calls('recall.check')).toBe(before);
    // Rx suggests; nothing is rated until the doctor taps.
    const [n] = await sql`select count(*)::int as n from learning.recall_answers where session_id = ${session}`;
    expect(n!.n).toBe(0);
    // A check id reused for another card, or for other words, is a conflict.
    expect((await check(cardOf['card:c-pearl']!, { checkId })).json.error.code).toBe('CONFLICT');
    expect((await check(cardOf['question:q-definition']!, { checkId, answer: 'something else' })).json.error.code).toBe('CONFLICT');
  });

  it('2. a right answer on a card with no history: Got it suggested, and no "why it slips" even if the model offers one', async () => {
    replies['recall.check'] = { verdict: 'right', line: 'Yes: the first block.', whySlips: 'Invented pattern.' };
    const res = await check(cardOf['card:c-pearl']!, { answer: 'the first one' });
    expect(res.json.check).toEqual({ verdict: 'right', line: 'Yes: the first block.', suggested: 'gotIt', whySlips: null, page: 'p.11' });
  });

  it('3. Rx slow or down: no check, so the app shows the answer with "Rx couldn’t check this one"; the failure is kept', async () => {
    replies['recall.check'] = 'AI_TIMEOUT';
    const checkId = randomUUID();
    expect((await check(cardOf['card:c-mnemonic']!, { checkId })).json).toEqual({ checkId, check: null });
    const [row] = await sql`select verdict, failure from learning.recall_checks where id = ${checkId}`;
    expect(row).toEqual({ verdict: null, failure: 'AI_TIMEOUT' });
    replies['recall.check'] = { verdict: 'notYet', line: 'Not yet.', whySlips: null };
    expect((await check(cardOf['card:c-mnemonic']!, { checkId })).json.check).toBeNull(); // a retry replays the outcome
  });

  it('3b. the doctor’s tap overrules Rx: a check they then rated Got it is not a miss "why it slips" draws on', async () => {
    replies['recall.check'] = { verdict: 'notYet', line: 'Not yet.', whySlips: null };
    await check(cardOf['block:b-trap']!, { answer: 'my own words' });
    expect((await call('POST', '/v1/recall/answers', { answerId: randomUUID(), sessionId: session, cardId: cardOf['block:b-trap'], rating: 'gotIt', channel: 'app' })).status).toBe(200);
    replies['recall.check'] = { verdict: 'notYet', line: 'Not yet.', whySlips: 'You always say your own words.' };
    const res = await check(cardOf['block:b-trap']!, { answer: 'my own words again' });
    expect(res.json.check.whySlips).toBeNull();
    expect(asked.at(-1)!.prompt).toContain('Earlier wrong answers (JSON, newest first): []');
  });

  it('4. only the doctor’s own card, in their open session; bad bodies are 400', async () => {
    expect((await check(cardOf['card:c-pearl']!, {}, other)).status).toBe(404);
    expect((await check(cardOf['card:c-pearl']!, { sessionId: randomUUID() })).status).toBe(404);
    expect((await check(randomUUID())).status).toBe(404);
    expect((await check(cardOf['card:c-pearl']!, { answer: '   ' })).status).toBe(400);
    expect((await check(cardOf['card:c-pearl']!, { answer: 'x'.repeat(301) })).status).toBe(400);
    expect((await check(cardOf['card:c-pearl']!, { extra: 1 })).status).toBe(400);
  });

  it('5. a new angle only for a card that came back after Forgot: made once, then the same one; the answer stays the card’s own', async () => {
    const before = calls('recall.angle');
    expect((await angle(cardOf['question:q-order']!)).json).toEqual({ angle: null }); // a guess, not back yet
    expect((await angle(cardOf['question:q-definition']!)).json).toEqual({ angle: null }); // a Sure miss is first shown as met
    expect(calls('recall.angle')).toBe(before);
    expect((await call('POST', '/v1/recall/answers', { answerId: randomUUID(), sessionId: session, cardId: cardOf['question:q-definition'], rating: 'forgot', channel: 'app' })).status).toBe(200);
    replies['recall.angle'] = { stem: 'A test needs the same input every run. What does it load?' };
    const made = await angle(cardOf['question:q-definition']!);
    expect(made.json).toEqual({ angle: { stem: 'A test needs the same input every run. What does it load?', page: 'p.10' } });
    replies['recall.angle'] = { stem: 'Something else entirely, asked a second time.' };
    expect((await angle(cardOf['question:q-definition']!)).json).toEqual(made.json);
    expect(calls('recall.angle')).toBe(before + 1);
    // Answering the angle checks against the angle's question and the card's own key.
    replies['recall.check'] = { verdict: 'close', line: 'Close: name the fixture.', whySlips: null };
    const res = await check(cardOf['question:q-definition']!, { angle: true, answer: 'some data' });
    expect(res.json.check).toMatchObject({ verdict: 'close', suggested: 'hard' });
    expect(asked.at(-1)!.prompt).toContain('Question: A test needs the same input every run. What does it load?');
  });

  it('6. the done screen: one Rx sentence on the cards the doctor rated Forgot or Hard and the blocks to re-read; kept per set of slips', async () => {
    const rx = () => call('GET', `/v1/recall/sessions/${session}/rx`);
    const fixtureTitle = fixture.topic.title as string;
    const definition = { topicSlug: slug, topicTitle: fixtureTitle, blockId: 'b-definition', page: 'p.10' };
    // Rx down: no line, the blocks still; not asked again on a reload.
    replies['recall.slips'] = 'AI_TIMEOUT';
    expect((await rx()).json).toEqual({ line: null, reread: [definition] });
    const failed = calls('recall.slips');
    expect(asked.at(-1)!.timeoutMs).toBe(3000);
    expect((await rx()).json.line).toBeNull();
    expect(calls('recall.slips')).toBe(failed);
    // Checks Rx found wrong are not slips by themselves (b-trap was checked not yet, then rated Got it): only taps are.
    expect((await rx()).json.reread.map((r: Json) => r.blockId)).toEqual(['b-definition']);
    // A new slip is a new set: a new sentence, kept.
    expect((await call('POST', '/v1/recall/answers', { answerId: randomUUID(), sessionId: session, cardId: cardOf['card:c-pearl'], rating: 'hard', channel: 'app' })).status).toBe(200);
    replies['recall.slips'] = { line: 'Today’s slips were both about what a test reads first.' };
    const res = await rx();
    expect(res.json.line).toBe('Today’s slips were both about what a test reads first.');
    expect(res.json.reread).toHaveLength(2);
    expect(res.json.reread).toContainEqual(definition);
    expect(res.json.reread).toContainEqual({ topicSlug: slug, topicTitle: fixtureTitle, blockId: 'b-pearl', page: 'p.11' });
    const before = calls('recall.slips');
    expect((await rx()).json).toEqual(res.json);
    expect(calls('recall.slips')).toBe(before);
    // A card set aside leaves the done screen.
    expect((await call('POST', `/v1/cards/${cardOf['card:c-pearl']}/suspend`)).status).toBe(200);
    expect((await rx()).json.reread).toEqual([definition]);
    expect((await call('POST', `/v1/cards/${cardOf['card:c-pearl']}/unsuspend`)).status).toBe(200);
    expect((await rx()).json.line).toBe(res.json.line);
    expect((await call('GET', `/v1/recall/sessions/${session}/rx`, undefined, other)).status).toBe(404);
  });

  it('7. Rx in recall is free: no reading minutes', async () => {
    const [beats] = await sql`select count(*)::int as n from billing.meter_beats where doctor_id = ${doctorId}`;
    expect(beats!.n).toBe(0);
  });

  it('7b. a card whose key was corrected shows its pinned faces: Rx judges it by its own key only, and gives no angle', async () => {
    // As in recall's own narrative: a kept question keeps its key, so it leaves the note and comes back corrected.
    const publish = async (edit: (d: Json) => void, extra: Json = {}) => {
      const d = structuredClone(fixture);
      d.topic.slug = slug;
      d.topic.book = book;
      edit(d);
      const imported = await call('POST', `${A}/import`, d, admin);
      expect(imported.status).toBe(200);
      expect((await call('POST', `${A}/topics/${slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Key corrected.', ...extra }, admin)).status).toBe(200);
    };
    await publish(
      (d) => {
        d.questions = [];
        d.warmup = [];
        d.blocks = d.blocks.filter((x: Json) => x.id !== 'q-definition-check');
        for (const st of d.blocks.find((x: Json) => x.id === 'b-case').steps) delete st.questionId;
      },
      { acceptRemovedBlockIds: ['q-definition-check'] },
    );
    await publish((d) => {
      const q = d.questions.find((x: Json) => x.id === 'q-definition');
      q.correct = 'C'; // the doctor picked A; the card was made against B
      q.explanation.whyYourPickFeltRight = { A: 'x', B: 'y', D: 'z' };
    });
    replies['recall.check'] = { verdict: 'close', line: 'Close.', whySlips: null };
    const res = await check(cardOf['question:q-definition']!, { answer: 'fixed data' });
    expect(res.json.check).toMatchObject({ verdict: 'close', page: null });
    expect(asked.at(-1)!.prompt).toContain('Source passage: none');
    const before = calls('recall.angle');
    expect((await angle(cardOf['question:q-definition']!)).json).toEqual({ angle: null });
    expect(calls('recall.angle')).toBe(before);
  });

  it('8. at most 200 checks a day, then 429', async () => {
    await sql`insert into learning.recall_checks (id, doctor_id, card_id, session_id, answer) select gen_random_uuid(), ${doctorId}, gen_random_uuid(), gen_random_uuid(), 'x' from generate_series(1, 200)`;
    const res = await check(cardOf['card:c-pearl']!);
    expect([res.status, res.json.error.code]).toEqual([429, 'RATE_LIMITED']);
  });
});
