import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AI, type AiPort } from '../src/modules/ai';
import { ORIGINALS, UpdatesReviewService } from '../src/modules/updates';
import { buildTestApp } from '../src/test-app';
import { ORIGINAL, ORIGINAL_URL, updateDoc } from './fixtures/update';

// A reviewing doctor puts a line right themselves, and doctors who read the wrong one learn of it (ADR-0043). Real Postgres (CLAUDE.md §5).
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
const run = String(Date.now()).slice(-8);
// Phones are 96…, a mobile range: `+918x` and eight digits of the clock is a landline or nobody’s number for hours at a time.
const slug = `bolus-${run}`;
const A = '/v1/admin/updates';
let doubts: Array<{ line: number; why: string }> = [];
const ai: AiPort = {
  embed: async () => ({ ok: false, code: 'AI_NOT_CONFIGURED' }),
  generate: async (r) => (r.purpose === 'updates.check' ? { ok: true, text: JSON.stringify({ doubts }), model: 'fake', usage: { inputTokens: 1, outputTokens: 1, thoughtTokens: 0 } } : { ok: false, code: 'AI_UNAVAILABLE' }),
};
let app: NestFastifyApplication;
let sql: postgres.Sql;
let [admin, asha, ravi] = ['', '', ''];

const call = async (method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown, token = admin) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (phone: string): Promise<string> => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: '000000', termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
/** Sends it and waits for the second reading, then reads it as the page does. */
const settled = async (path: string, body: object): Promise<Json> => {
  const res = await call('POST', path, body);
  expect(res.status, JSON.stringify(res.json)).toBe(200);
  await app.get(UpdatesReviewService).idle();
  return (await call('GET', `${A}/${res.json.id}`)).json;
};
const publish = (d: Json, correction: string | null = null) => call('POST', `${A}/${d.id}/publish`, { hash: d.review.hash, seen: [], correction });
const marked = async (token: string) => ((await call('GET', '/v1/updates', undefined, token)).json.updates as Json[]).find((u) => u.slug === slug)!.correctedSinceRead;
const open = async (token: string) => (await call('GET', `/v1/updates/${slug}`, undefined, token)).json;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  await sql`delete from updates.articles`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91960${run.slice(1)}`] }, [
    { token: AI, value: ai },
    { token: ORIGINALS, value: { read: async (u: string) => (u === ORIGINAL_URL ? ORIGINAL : null) } },
  ]);
  admin = await signIn(`+91960${run.slice(1)}`);
  asha = await signIn(`+91961${run.slice(1)}`);
  ravi = await signIn(`+91964${run.slice(1)}`);
  await call('PATCH', '/v1/me', { displayName: 'Meera Nair' });
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a marked line, put right by the doctor', () => {
  let d: Json;
  it('comes with the places that say it, which the doctor changes; the whole draft is then checked again', async () => {
    const wrong = updateDoc(slug, { change: 'Give about 500 mL, look at the patient again, and only then give more.' });
    d = await settled(A, wrong);
    const doubt = d.review.claims.find((c: Json) => c.state === 'look');
    expect(doubt).toMatchObject({ id: 'number-500' });
    expect(d.review.places).toEqual({ 'number-500': [{ at: 'change', where: 'What changes for you', words: wrong.change, max: 360 }] });

    const words = 'Give about 250 mL, look at the patient again, and only then give more.';
    const body = { hash: d.review.hash, changes: [{ at: 'change', words }] };
    expect((await call('POST', `${A}/${d.id}/words`, body, asha)).status).toBe(403);
    const fixed = await settled(`${A}/${d.id}/words`, body);
    expect(fixed.review).toMatchObject({ secondReading: 'done', places: {}, article: { change: words } });
    expect(fixed.review.claims.every((c: Json) => c.state === 'supported')).toBe(true);
    // The words that were on screen are gone: the same body again changes nothing.
    expect((await call('POST', `${A}/${d.id}/words`, body)).status).toBe(409);
    const bad = await call('POST', `${A}/${d.id}/words`, { hash: fixed.review.hash, changes: [{ at: 'title', words: 'x' }] });
    expect(bad).toMatchObject({ status: 400, json: { error: { message: 'Title: too short. A few words must stay.' } } });
    expect((await sql`select actor_id is not null as by_hand from updates.events where article_id = ${d.id} and what = 'drafted' order by at desc limit 1`)[0]).toEqual({ by_hand: true });
    d = fixed;
  });

  it('a line the second reader doubts, and a claim, name their places too; one sent back is not changed by hand', async () => {
    doubts = [{ line: 1, why: 'The original says appropriate, not required' }];
    const again = await settled(`${A}/${d.id}/words`, { hash: d.review.hash, changes: [{ at: 'b3', words: 'Give 250 mL each time.' }] });
    expect(again.review.places.c1.map((p: Json) => p.at)).toEqual(expect.arrayContaining(['b3', 'claim.c1.text']));
    doubts = [];
    const back = (await call('POST', `${A}/${d.id}/send-back`, { hash: again.review.hash, reason: 'Say it is for adults' })).json;
    expect((await call('POST', `${A}/${d.id}/words`, { hash: back.review.hash, changes: [{ at: 'b3', words: 'Give 250 mL.' }] })).status).toBe(409);
    d = await settled(A, updateDoc(slug));
  });
});

describe('a correction, for the doctors who read what was wrong', () => {
  it('is marked in the list for them alone, says what was wrong and what changed, and the mark goes once they open it', async () => {
    const first = await call('GET', `${A}`);
    const one = await settled(A, updateDoc(slug));
    expect(first.status).toBe(200);
    // A first version corrects nothing, whatever is sent with it.
    expect((await publish(one, 'Nothing was there before this.')).status).toBe(200);
    expect(await open(asha)).toMatchObject({ corrected: false, corrections: [] });

    const looks = await settled(A, updateDoc(slug, { summary: 'A new guideline asks for small, repeated amounts of fluid in adults with suspected sepsis only.' }));
    expect((await publish(looks)).status).toBe(200);
    expect(await open(ravi)).toMatchObject({ version: 2, corrected: false });
    expect([await marked(asha), await marked(ravi)]).toEqual([false, false]);

    const right = await settled(A, updateDoc(slug, { change: 'Give 250 mL to an adult, look again, and only then give more.' }));
    expect((await publish(right, 'It did not say that this is for adults.')).status).toBe(200);
    expect([await marked(asha), await marked(ravi), await marked(admin)]).toEqual([true, true, false]);
    const page = await open(asha);
    expect(page.corrected).toBe(true);
    expect(page.corrections).toHaveLength(1);
    expect(page.corrections[0].note).toBe('It did not say that this is for adults.');
    expect(page.corrections[0].changes).toContainEqual({ where: 'What changes for you', was: updateDoc(slug).change, now: 'Give 250 mL to an adult, look again, and only then give more.' });
    expect([await marked(asha), await marked(ravi)]).toEqual([false, true]);

    // Corrected again at the same place: the older entry no longer says what the update says now. An app that does not say is refused.
    const again = await settled(A, updateDoc(slug, { change: 'Give 250 mL to an adult, look again within the hour, and only then give more.' }));
    expect((await call('POST', `${A}/${again.id}/publish`, { hash: again.review.hash, seen: [] })).json.error.message).toContain('open it again');
    expect((await publish(again, 'It did not say when to look again.')).status).toBe(200);
    const { corrections } = await open(asha);
    expect(corrections.map((c: Json) => [c.note, c.changes.length])).toEqual([['It did not say when to look again.', 1], ['It did not say that this is for adults.', 1]]);
    expect(corrections[1].changes[0].where).toBe('Summary on the card');
  });
});
