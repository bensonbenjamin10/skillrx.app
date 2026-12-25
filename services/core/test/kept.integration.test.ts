import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { encodeInkPoints, routes, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
const CODE = '000000';
const run = String(Date.now()).slice(-8);
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const book = `kept-book-${run}`;
const slug = `kept-topic-${run}`;
const second = `kept-second-${run}`;
const third = `kept-third-${run}`;
const TITLES: Record<string, string> = { [slug]: 'Kept, the first note', [second]: 'Kept, the second note', [third]: 'Kept, the third note' };
const A = '/v1/admin/content';

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let other = '';

const call = async (method: Method, path: string, body?: unknown, tok = doctor) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: tok ? { authorization: `Bearer ${tok}` } : {} });
  return { status: res.statusCode, json: (res.body ? res.json() : null) as Json };
};
const signIn = async (phone: string) => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const publish = async (s: string, order: number) => {
  const d = structuredClone(fixture);
  if (s === third) d.warmup = ['q-definition'];
  Object.assign(d.topic, { slug: s, book, order, title: TITLES[s] });
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  expect((await call('POST', `${A}/topics/${s}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Checked.' }, admin)).status).toBe(200);
};
const kept = async (tok = doctor) => {
  const r = await call('GET', routes.kept.kept.path, undefined, tok);
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return r.json;
};
const ok = (r: { status: number; json: Json }) => expect(r.status, JSON.stringify(r.json)).toBe(200);
const answer = (topic: string, b: Json) => call('POST', `/v1/learning/topics/${topic}/attempts`, { attemptId: randomUUID(), confidence: 'sure', ...b });
const highlight = (topic: string, ...anchors: Json[]) =>
  call('PUT', routes.highlights.keep.path.replace(':batchId', randomUUID()), { topic, version: 1, origin: { by: 'doctor' }, marks: anchors.map((anchor, i) => ({ n: i + 1, anchor })) });
const ink = (changeId: string, body: Json) => call('PUT', routes.ink.change.path.replace(':changeId', changeId), { topic: slug, version: 1, ...body });
const frame = { width: 600, textScale: 1, platform: 'ios', layout: 1, device: 'tablet' };
const stroke = (block: string) => ({ id: randomUUID(), block, tool: 'pen', colour: 'ink', size: 20, space: 'px', points: encodeInkPoints([{ x: 0, y: 0 }, { x: 10, y: 1 }]) });
const NOTHING = { saved: 0, marks: { total: 0, notes: [] }, wrong: { total: 0, notes: [] } };

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91941${run.slice(1)}`] });
  admin = await signIn(`+91941${run.slice(1)}`);
  await call('PATCH', '/v1/me', { displayName: 'Kept Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Kept Textbook', edition: '1e', shortLabel: 'KP1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Keeping', pages: { from: 1, to: 50 } }, admin);
  await publish(slug, 1);
  await publish(second, 2);
  await publish(third, 3);
  doctor = await signIn(`+91942${run.slice(1)}`);
  other = await signIn(`+91943${run.slice(1)}`);
});
afterAll(async () => {
  if (sql) await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug in (${slug}, ${second}, ${third})`;
  await app?.close();
  await sql?.end();
});

describe('what a doctor has kept (R1-281): the counts on their page, and the notes behind them', () => {
  it('1. needs a sign-in, and starts at nothing', async () => {
    expect((await call('GET', routes.kept.kept.path, undefined, '')).status).toBe(401);
    expect(await kept()).toEqual(NOTHING);
  });

  it('2. adds up highlights, typed notes and paragraphs with ink, by note, the most first', async () => {
    ok(await highlight(second, { block: 'b-steps' }));
    ok(await highlight(slug, { block: 'b-definition', range: [13, 30] }, { block: 'b-kinds', part: 'r2' }));
    ok(await call('PUT', routes.notes.put.path.replace(':id', randomUUID()), { topic: slug, section: 'h-what', text: 'Ask about travel', version: 1, step: 1 }));
    // Two strokes on one paragraph are one mark.
    ok(await ink(randomUUID(), { step: 1, frame, add: [stroke('b-cycle'), stroke('b-cycle'), stroke('b-steps')] }));
    expect((await kept()).marks).toEqual({ total: 6, notes: [{ slug, title: TITLES[slug], count: 5 }, { slug: second, title: TITLES[second], count: 1 }] });
  });

  it('3. what the eraser hid or took away is not counted, and an Undo brings it back', async () => {
    const drawn = stroke('b-pearl');
    ok(await ink(randomUUID(), { step: 1, frame, add: [drawn] }));
    const words = ((await call('GET', routes.highlights.list.path.replace(':slug', slug))).json.highlights as Json[])[0]!.id as string;
    expect((await kept()).marks.total).toBe(7);
    const sweep = randomUUID();
    ok(await ink(sweep, { step: 1, erase: [drawn.id], hide: [words] }));
    expect((await kept()).marks.total).toBe(5);
    ok(await call('PUT', routes.ink.change.path.replace(':changeId', sweep), { topic: slug, step: 2, applied: false }));
    expect((await kept()).marks.total).toBe(7);
  });

  it('4. a question stands wrong until it is answered right where it counts', async () => {
    ok(await answer(slug, { questionId: 'q-definition', phase: 'note', chosen: 'A' }));
    expect((await kept()).wrong).toEqual({ total: 1, notes: [{ slug, title: TITLES[slug], count: 1 }] });
    ok(await answer(second, { questionId: 'q-definition', phase: 'note', chosen: 'B' }));
    expect((await kept()).wrong.total).toBe(1);
  });

  it('4b. a warm-up miss counts by itself, and the same question right in the note clears it', async () => {
    // The fixture asks its warm-up question in no question block, so a third note's in-note check is its warm-up here.
    ok(await answer(third, { questionId: 'q-definition', phase: 'warmup', chosen: 'A' }));
    expect((await kept()).wrong.notes).toContainEqual({ slug: third, title: TITLES[third], count: 1 });
    ok(await answer(third, { questionId: 'q-definition', phase: 'note', chosen: 'B' }));
    expect((await kept()).wrong.total).toBe(1);
  });

  it('5. counts what is saved as the Saved list does, and only the doctor\'s own', async () => {
    ok(await call('PUT', routes.saved.save.path.replace(':id', randomUUID()), { topic: slug, kind: 'section', block: 'b-steps' }));
    expect((await kept()).saved).toBe(1);
    expect(await kept(other)).toEqual(NOTHING);
  });

  it('6. a note taken down leaves every count', async () => {
    await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug = ${slug}`;
    expect(await kept()).toEqual({ saved: 0, marks: { total: 1, notes: [{ slug: second, title: TITLES[second], count: 1 }] }, wrong: { total: 0, notes: [] } });
  });
});
