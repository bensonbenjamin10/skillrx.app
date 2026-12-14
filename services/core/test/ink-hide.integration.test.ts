import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { HIGHLIGHTS_PER_TOPIC_MAX, routes, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
type Method = 'GET' | 'PUT' | 'PATCH' | 'POST' | 'DELETE';
const CODE = '000000';
const run = String(Date.now()).slice(-8);
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const book = `hide-book-${run}`;
const slug = `hide-topic-${run}`;
const fullSlug = `hide-full-${run}`;
const doc = (s: string, order: number): Json => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug: s, book, order });
  return d;
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
const asha = { tok: '', id: '' };
const full = { tok: '', id: '' };

const call = async (method: Method, path: string, body?: unknown, tok = asha.tok) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: tok ? { authorization: `Bearer ${tok}` } : {} });
  return { status: res.statusCode, json: (res.body ? res.json() : null) as Json };
};
const signIn = async (phone: string) => {
  await call('POST', '/v1/auth/start', { phone }, '');
  const s = (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json;
  return { tok: s.accessToken as string, id: s.doctor.id as string };
};
const A = '/v1/admin/content';
const publish = async (d: Json) => {
  const imported = await call('POST', `${A}/import`, d, admin);
  expect(imported.status, JSON.stringify(imported.json)).toBe(200);
  expect((await call('POST', `${A}/topics/${d.topic.slug}/publish`, { contentHash: imported.json.draft.contentHash, note: 'Checked.' }, admin)).status).toBe(200);
};
const H = routes.highlights;
const I = routes.ink;
const listed = async (tok = asha.tok, topic = slug) => ((await call('GET', H.list.path.replace(':slug', topic), undefined, tok)).json.highlights as Json[]).map((h) => h.id as string);
const keep = (marks: Json[], tok = asha.tok, topic = slug, batchId = randomUUID()) => call('PUT', H.keep.path.replace(':batchId', batchId), { topic, version: 1, origin: { by: 'doctor' }, marks }, tok);
/** One eraser sweep (an ink change): `step` 1 hides, then Undo (`applied: false`) and Redo move the step. */
const sweep = (changeId: string, step: number, body: Json, tok = asha.tok, topic = slug) => call('PUT', I.change.path.replace(':changeId', changeId), { topic, step, ...body }, tok);
const WORDS = { block: 'b-definition', range: [13, 30] };
const ROW = { block: 'b-kinds', part: 'r2' };
const LIST = { block: 'b-steps' };

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [`+91952${run.slice(1)}`] });
  admin = (await signIn(`+91952${run.slice(1)}`)).tok;
  await call('PATCH', '/v1/me', { displayName: 'Hide Admin' }, admin);
  await call('PUT', `${A}/books/${book}`, { title: 'Hide Textbook', edition: '1e', shortLabel: 'HD1', specialtyId: 'general-medicine' }, admin);
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Erasing', pages: { from: 1, to: 50 } }, admin);
  await publish(doc(slug, 1));
  await publish(doc(fullSlug, 2));
  Object.assign(asha, await signIn(`+91953${run.slice(1)}`));
  Object.assign(full, await signIn(`+91954${run.slice(1)}`));
});
afterAll(async () => {
  if (sql) await sql`update content.topics set live_version_id = null, withdrawn_at = now() where slug in (${slug}, ${fullSlug})`;
  await app?.close();
  await sql?.end();
});

describe('Pen part 5b (R1-24b): the eraser hides her word marks, Undo brings them back, and hidden marks hold no room', () => {
  let words = '';
  let row = '';
  const swept = randomUUID();

  it('1. an eraser sweep over a word mark hides it from the list; her other marks stay', async () => {
    const kept = await keep([{ n: 1, anchor: WORDS }, { n: 2, anchor: ROW }]);
    [words, row] = kept.json.kept.map((k: Json) => k.highlight.id as string);
    expect((await sweep(swept, 1, { version: 1, hide: [words] })).json).toMatchObject({ applied: true, dropped: [] });
    expect(await listed()).toEqual([row]);
  });

  it('2. Undo of the sweep brings the mark back as it was; Redo hides it again', async () => {
    expect((await sweep(swept, 2, { applied: false })).json.dropped).toEqual([]);
    expect(await listed()).toEqual([words, row]);
    expect((await sweep(swept, 3, { version: 1, hide: [words] })).json.applied).toBe(true);
    expect(await listed()).toEqual([row]);
  });

  it('3. a call sent again after its mark was hidden leaves that mark out, as one removed since', async () => {
    const batch = randomUUID();
    const first = await keep([{ n: 1, anchor: LIST }], asha.tok, slug, batch);
    const list = first.json.kept[0].highlight.id as string;
    await sweep(randomUUID(), 1, { version: 1, hide: [list] });
    expect((await keep([{ n: 1, anchor: LIST }], asha.tok, slug, batch)).json).toEqual({ kept: [], dropped: [] });
  });

  it('4. marking the words again under a hidden mark makes a new one that shows; the old one is replaced, so an Undo of the sweep adds nothing twice', async () => {
    const again = await keep([{ n: 1, anchor: WORDS }]);
    const fresh = again.json.kept[0];
    expect([fresh.already, fresh.highlight.id === words]).toEqual([false, false]);
    expect(await listed()).toContain(fresh.highlight.id);
    expect(await listed()).not.toContain(words);
    // The Undo cannot bring the replaced mark back, and says so (5b review M1).
    expect((await sweep(swept, 4, { applied: false })).json.dropped).toEqual([{ id: words, why: 'gone' }]);
    expect((await listed()).filter((id) => id === fresh.highlight.id)).toHaveLength(1);
    expect(await listed()).not.toContain(words);
  });

  it('5. hidden marks are not counted: a full note takes new marks once some are erased; an Undo past the limit is never refused', async () => {
    const ranges = (from: number, count: number) => Array.from({ length: count }, (_, i) => ({ n: i + 1, anchor: { block: 'b-definition', range: [Math.floor((from + i) / 15), Math.floor((from + i) / 15) + 3 + ((from + i) % 15)] } }));
    const made: string[] = [];
    for (let from = 0; from < HIGHLIGHTS_PER_TOPIC_MAX; from += 20) made.push(...(await keep(ranges(from, 20), full.tok, fullSlug)).json.kept.map((k: Json) => k.highlight.id as string));
    expect(made).toHaveLength(HIGHLIGHTS_PER_TOPIC_MAX);
    expect((await keep([{ n: 1, anchor: ROW }], full.tok, fullSlug)).json.dropped).toEqual([{ n: 1, reason: 'limit' }]);
    const erase = randomUUID();
    await sweep(erase, 1, { version: 1, hide: made.slice(0, 2) }, full.tok, fullSlug);
    const two = await keep([{ n: 1, anchor: ROW }, { n: 2, anchor: LIST }], full.tok, fullSlug);
    expect([two.json.kept.length, two.json.dropped]).toEqual([2, []]);
    expect(await listed(full.tok, fullSlug)).toHaveLength(HIGHLIGHTS_PER_TOPIC_MAX);
    expect((await sweep(erase, 2, { applied: false }, full.tok, fullSlug)).status).toBe(200);
    expect(await listed(full.tok, fullSlug)).toHaveLength(HIGHLIGHTS_PER_TOPIC_MAX + 2);
    expect((await keep([{ n: 1, anchor: { block: 'b-cycle' } }], full.tok, fullSlug)).json.dropped).toEqual([{ n: 1, reason: 'limit' }]);
  });

  it('6. a word mark hidden by a sweep that has stood 30 days goes for good at her next new change on the note; that Undo answers gone', async () => {
    const kept = await keep([{ n: 1, anchor: ROW }]);
    const id = (kept.json.kept[0]?.highlight.id ?? row) as string;
    const old = randomUUID();
    await sweep(old, 1, { version: 1, hide: [id] });
    // Scaffolding: the sweep moved 31 days back, and the note last swept 25 hours ago.
    await sql`update learning.ink_changes set created_at = now() - interval '31 days', changed_at = now() - interval '31 days' where id = ${old}`;
    await sql`update learning.ink_revs set swept_at = now() - interval '25 hours' where doctor_id = ${asha.id}`;
    await sweep(randomUUID(), 1, { version: 1, erase: [randomUUID()] });
    expect((await sql`select count(*)::int as n from learning.highlights where id = ${id}`)[0]!.n).toBe(0);
    expect((await sweep(old, 2, { applied: false })).json.dropped).toEqual([{ id, why: 'gone' }]);
  });
});
