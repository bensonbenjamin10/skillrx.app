import { randomUUID } from 'node:crypto';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION, UPDATE_ASKS_PER_DAY, UPDATE_QUESTIONS_OPEN_MAX } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { AI, type AiPort } from '../src/modules/ai';
import { NEWS_FEEDS, ORIGINALS, UpdatesQuestionsService, UpdatesReviewService } from '../src/modules/updates';
import { PUSH, type PushMessage } from '../src/modules/messaging';
import { buildTestApp } from '../src/test-app';
import { ORIGINAL, ORIGINAL_URL, updateDoc } from './fixtures/update';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
const run = String(Date.now()).slice(-8);
// Phones are 96…, a mobile range: `+918x` and eight digits of the clock is a landline or nobody’s number for hours at a time.
const slug = (s: string) => `${s}-${run}`;

const replies: Record<string, (prompt: string) => unknown> = { 'updates.check': () => ({ doubts: [] }) };
const ai: AiPort = {
  embed: async () => ({ ok: false, code: 'AI_NOT_CONFIGURED' }),
  generate: async (r) => {
    const say = replies[r.purpose]?.(r.prompt);
    return say === undefined ? { ok: false, code: 'AI_UNAVAILABLE' } : { ok: true, text: JSON.stringify(say), model: 'fake', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } };
  },
};
const pushed: PushMessage[] = [];
let pushOk = true;
let adminId = '';
let ashaId = '';
let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let asha = '';
let ravi = '';
let nila = '';

const call = async (method: Method, path: string, body?: unknown, token = asha) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (phone: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: '000000', termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  await sql`delete from updates.articles`;
  await sql`delete from updates.questions`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91960${run.slice(1)}`] }, [
    { token: AI, value: ai },
    { token: ORIGINALS, value: { read: async (u: string) => (u === ORIGINAL_URL ? ORIGINAL : null) } },
    { token: PUSH, value: { send: async (m: PushMessage[]) => (pushed.push(...m), m.map((_, i) => (pushOk ? { ok: true, id: `t-${run}-${pushed.length}-${i}` } : { ok: false, code: 'PUSH_UNAVAILABLE' }))), receipts: async () => new Map() } },
    { token: NEWS_FEEDS, value: { latest: async () => ({ items: [], silent: [] }) } },
  ]);
  admin = await signIn(`+91960${run.slice(1)}`);
  asha = await signIn(`+91961${run.slice(1)}`);
  ravi = await signIn(`+91964${run.slice(1)}`);
  nila = await signIn(`+91965${run.slice(1)}`);
  const idOf = async (phone: string) => (await sql`select id from identity.doctors where phone_e164 = ${phone}`)[0]!.id as string;
  adminId = await idOf(`+91960${run.slice(1)}`);
  ashaId = await idOf(`+91961${run.slice(1)}`);
  await call('PATCH', '/v1/me', { displayName: 'Meera Nair' }, admin);
  const { id } = (await call('POST', '/v1/admin/updates', updateDoc(slug('fluids')), admin)).json;
  await app.get(UpdatesReviewService).idle();
  const { review } = (await call('GET', `/v1/admin/updates/${id}`, undefined, admin)).json;
  expect((await call('POST', `/v1/admin/updates/${id}/publish`, { hash: review.hash, seen: [] }, admin)).status).toBe(200);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});
beforeEach(() => {
  delete replies['ask.rx'];
});

describe('asking about an update', () => {
  const at = `/v1/updates/${slug('fluids')}`;
  const good = { answerable: true, lead: 'About 250 mL.', points: [{ text: 'Give 250 mL at a time.', passage: 'p3', quote: 'Give 250 mL at a time.', label: 'How much fluid' }], compare: null, show: null, askNext: [], missing: '', says: '', saysPassage: null };
  it('Rx answers from the update alone, counted once, and a failure is given back', async () => {
    replies['ask.rx'] = () => good;
    const id = randomUUID();
    const ask = (body: object) => call('POST', `${at}/ask`, body);
    expect((await ask({ id, question: 'How much fluid at a time?' })).json).toEqual({ state: 'answer', lead: 'About 250 mL.', points: ['Give 250 mL at a time.'], from: 'update', passedOn: false, left: UPDATE_ASKS_PER_DAY - 1 });
    expect((await ask({ id, question: 'How much fluid at a time?' })).json.left).toBe(UPDATE_ASKS_PER_DAY - 1);
    // The same id long after, or from someone else, is not a free ask.
    await sql`update updates.asks set at = now() - interval '5 minutes' where id = ${id}`;
    expect((await ask({ id, question: 'And how much in all?' })).status).toBe(409);
    expect((await call('POST', `${at}/ask`, { id, question: 'How much fluid?' }, ravi)).status).toBe(409);
    delete replies['ask.rx'];
    expect((await ask({ id: randomUUID(), question: 'How much fluid at a time?' })).json.error?.code).toBe('DEPENDENCY_UNAVAILABLE');
    replies['ask.rx'] = () => ({ ...good, answerable: false, lead: '', points: [], missing: 'The update does not cover dengue.' });
    const passed = randomUUID();
    expect((await ask({ id: passed, question: 'And in dengue shock?' })).json).toEqual({ state: 'notInUpdate', from: 'update', passedOn: true, lead: 'The update does not cover dengue.', points: [], left: UPDATE_ASKS_PER_DAY - 2 });
    // It waits already, under the ask's id; the same words asked again do not wait twice.
    expect((await ask({ id: randomUUID(), question: 'and in Dengue shock?' })).json.passedOn).toBe(true);
    expect((await call('GET', '/v1/admin/update-questions', undefined, admin)).json.questions).toEqual([expect.objectContaining({ id: passed, words: 'And in dengue shock?', byRx: true })]);
    await call('DELETE', `/v1/update-questions/${passed}`);
  });

  it('Rx is asked of the update and of the original apart: the update’s answer wins, the original’s is labelled and must quote it', async () => {
    const none = { ...good, answerable: false, lead: '', points: [], missing: 'The update does not say.' };
    const line = (quote: string) => ({ ...good, lead: 'Avoid a MAP below 60 mmHg.', points: [{ text: 'Avoid MAP below 60 mmHg.', passage: 'o1', quote, label: 'Pressure to avoid' }] });
    const prompts: string[] = [];
    const say = (update: object, original: object) => {
      prompts.length = 0;
      replies['ask.rx'] = (p) => (prompts.push(p), p.includes('key="o1"') ? original : update);
    };
    const ask = async () => (await call('POST', `${at}/ask`, { id: randomUUID(), question: 'Which MAP should we avoid?' }, nila)).json;
    say(none, line('Avoid MAP below 60 mmHg'));
    expect(await ask()).toMatchObject({ state: 'answer', from: 'original', passedOn: false, points: ['Avoid MAP below 60 mmHg.'] });
    expect(prompts).toHaveLength(2);
    expect(prompts.find((p) => p.includes('key="o1"'))).toContain('note="The original: Guideline on fluids"');
    expect(prompts.filter((p) => p.includes('key="o1"') && p.includes('key="p1"'))).toEqual([]);
    say(good, line('Avoid MAP below 60 mmHg'));
    expect(await ask()).toMatchObject({ state: 'answer', from: 'update', lead: 'About 250 mL.' });
    // A quote of a word or two, or one that is not there, is no answer: it goes to a doctor.
    for (const quote of ['MAP', 'MAP is best kept above 60']) {
      say(none, line(quote));
      expect(await ask()).toMatchObject({ state: 'notInUpdate', passedOn: true });
    }
    await sql`delete from updates.questions`;
  });

  it('a question waits for a reviewing doctor, seen only by its asker until answered, and never names them', async () => {
    const id = randomUUID();
    const q = await call('POST', `${at}/questions`, { id, words: 'Does this hold in dengue shock?' });
    expect(q.json).toMatchObject({ id, mine: true, answer: null });
    expect((await call('POST', `${at}/questions`, { id, words: 'Does this hold in dengue shock?' })).status).toBe(200);
    expect((await call('GET', at, undefined, ravi)).json.questions).toEqual([]);
    expect((await call('GET', '/v1/admin/update-questions', undefined, admin)).json.questions).toEqual([expect.objectContaining({ id, slug: slug('fluids') })]);
    // The reviewing doctors are told once, by day; a push nobody took is tried again.
    const questions = app.get(UpdatesQuestionsService);
    const day = new Date('2026-12-25T06:00:00Z');
    expect(await questions.tellReviewers(day)).toBe(0); // no admin has a phone yet
    await sql`insert into messaging.push_devices ${sql([[adminId, `ExponentPushToken[admin-${run}]`], [ashaId, `ExponentPushToken[asha-${run}]`]].map(([doctor_id, token]) => ({ doctor_id, token, platform: 'android' })) as never)}`;
    expect(await questions.tellReviewers(new Date('2026-12-25T20:00:00Z'))).toBe(0); // 1:30 am in India
    pushOk = false;
    expect(await questions.tellReviewers(day)).toBe(0);
    pushOk = true;
    pushed.length = 0;
    expect(await questions.tellReviewers(day)).toBe(1);
    expect(await questions.tellReviewers(day)).toBe(0);
    expect(pushed).toEqual([expect.objectContaining({ to: `ExponentPushToken[admin-${run}]`, title: 'A doctor’s question waits for you', data: { url: '/updates/review' } })]);
    expect(JSON.stringify(pushed)).not.toContain('dengue');
    expect((await call('POST', `/v1/admin/update-questions/${id}/answer`, { words: 'No. Follow the dengue guideline.' }, admin)).status).toBe(200);
    expect((await call('POST', `/v1/admin/update-questions/${id}/answer`, { words: 'No. Follow the dengue guideline.' }, admin)).status).toBe(200);
    await questions.idle();
    // Its asker is told, once, though the answer was sent twice.
    expect(pushed.slice(1)).toEqual([expect.objectContaining({ to: `ExponentPushToken[asha-${run}]`, title: 'Your question is answered', data: { url: at.replace('/v1', '') } })]);
    expect((await call('POST', `/v1/admin/update-questions/${id}/close`, undefined, admin)).status).toBe(404); // answered already
    const seen = (await call('GET', at, undefined, ravi)).json.questions;
    expect(seen).toEqual([expect.objectContaining({ id, mine: false, answer: expect.objectContaining({ words: 'No. Follow the dengue guideline.', by: expect.stringContaining('Meera Nair') }) })]);
    expect((await call('DELETE', `/v1/update-questions/${id}`, undefined, ravi)).status).toBe(200); // not hers: nothing goes
    expect((await call('GET', at)).json.questions).toHaveLength(1);
    await call('DELETE', `/v1/update-questions/${id}`);
    expect((await call('GET', at)).json.questions).toEqual([]);
  });

  it('only so many wait at once', async () => {
    for (let i = 0; i < UPDATE_QUESTIONS_OPEN_MAX; i++) expect((await call('POST', `${at}/questions`, { id: randomUUID(), words: `Question number ${i}` }, ravi)).status).toBe(200);
    expect((await call('POST', `${at}/questions`, { id: randomUUID(), words: 'One more question' }, ravi)).json.error?.code).toBe('RATE_LIMITED');
    // Rx still says what it can; the question does not wait, and the doctor is told so.
    replies['ask.rx'] = () => ({ ...good, answerable: false, missing: 'The update does not say.' });
    const ask = async () => (await call('POST', `${at}/ask`, { id: randomUUID(), question: 'What of pregnancy?' }, ravi)).json;
    expect(await ask()).toMatchObject({ state: 'notInUpdate', passedOn: false });
    // One left without an answer no longer waits: its asker alone sees that, and has room for another.
    const [first] = (await call('GET', '/v1/admin/update-questions', undefined, admin)).json.questions as Json[];
    expect((await call('POST', `/v1/admin/update-questions/${first!.id}/close`, undefined, ravi)).status).toBe(403);
    expect((await call('POST', `/v1/admin/update-questions/${first!.id}/close`, undefined, admin)).status).toBe(200);
    expect((await call('GET', at, undefined, ravi)).json.questions[0]).toMatchObject({ id: first!.id, closed: true, answer: null });
    expect((await call('GET', at)).json.questions).toEqual([]);
    expect(await ask()).toMatchObject({ passedOn: true });
    // Closed by mistake: an answer may still follow.
    expect((await call('POST', `/v1/admin/update-questions/${first!.id}/answer`, { words: 'It holds there too.' }, admin)).status).toBe(200);
    expect((await call('GET', at)).json.questions).toEqual([expect.objectContaining({ id: first!.id, closed: false, answer: expect.objectContaining({ words: 'It holds there too.' }) })]);
    // Those about an update that was withdrawn hold nothing up.
    const tellReviewers = () => app.get(UpdatesQuestionsService).tellReviewers(new Date('2026-12-25T06:00:00Z'));
    await sql`update updates.articles set withdrawn_at = now(), withdrawn_for = 'test' where slug = ${slug('fluids')}`;
    expect((await call('GET', '/v1/admin/update-questions', undefined, admin)).json.questions).toEqual([]);
    expect((await call('GET', '/v1/admin/updates', undefined, admin)).json.questionsWaiting).toBe(0);
    expect(await tellReviewers()).toBe(0);
    await sql`update updates.articles set withdrawn_at = null, withdrawn_for = null where slug = ${slug('fluids')}`;
    // Two servers asking at once: one tells of them all, the other of none.
    expect((await Promise.all([tellReviewers(), tellReviewers()])).sort()).toEqual([0, UPDATE_QUESTIONS_OPEN_MAX]);
  });
});
