import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { routes, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AI, type AiFailureCode, type AiPort, type EmbedRequest } from '../src/modules/ai';
import { SearchIndexer } from '../src/modules/content/service/search-indexer.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres with pgvector (CLAUDE.md §5, ADR-0014). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
const CODE = '000000';
const run = String(Date.now()).slice(-8);
const adminPhone = `+9193${run}`;
const doctorPhone = `+9192${run}`;
const book = `search-book-${run}`;
const slug = `search-topic-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const doc = (edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  d.topic.slug = slug;
  d.topic.book = book;
  edit(d);
  return d;
};

/**
 * The embedding vendor, faked (the database never is). PLUMBING ONLY: these vectors are word counts folded into 768
 * numbers, so they prove rows are embedded, copied and refused correctly, not that meaning search finds paraphrases
 * (that is the staging eval with the real model).
 */
const embedded: string[] = [];
let refuse: (text: string) => AiFailureCode | null = () => null;
const vectorOf = (text: string) => {
  const v = Array.from({ length: 768 }, () => 0);
  for (const w of text.toLowerCase().match(/[a-z0-9]+/g) ?? []) v[[...w].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 768, 7)]! += 1;
  v[767] = (v[767] ?? 0) + 0.001;
  return v;
};
const fakeAi: AiPort = {
  generate: async () => ({ ok: false, code: 'AI_NOT_CONFIGURED' }),
  embed: async (r: EmbedRequest) => {
    for (const t of r.texts) {
      const code = refuse(t);
      if (code) return { ok: false, code };
    }
    embedded.push(...r.texts);
    return { ok: true, vectors: r.texts.map(vectorOf), model: 'gemini-embedding-001' };
  },
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let indexer: SearchIndexer;

const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body?: unknown, token = admin) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (phone: string) => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const A = '/v1/admin/content';
const publish = async (d: Json) => {
  const r = await call('POST', `${A}/import`, d);
  if (r.status !== 200 && r.status !== 201) {
    const rep = await call('PUT', `${A}/topics/${slug}/draft`, d);
    expect(rep.status).toBe(200);
    return call('POST', `${A}/topics/${slug}/publish`, { contentHash: rep.json.draft.contentHash, note: 'Checked.' });
  }
  return call('POST', `${A}/topics/${slug}/publish`, { contentHash: r.json.draft.contentHash, note: 'Checked.' });
};
const rows = () => sql<Json[]>`
  select p.kind, p.anchor_id, p.part, p.seq, p.block_type, p.section, p.text, p.page_from, p.segments, p.version_id, p.embedding is not null as has_vector, p.embed_failures
    from content.search_passages p join content.topics t on t.id = p.topic_id
   where t.slug = ${slug} order by p.kind, p.anchor_id, p.seq`;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [adminPhone] }, [{ token: AI, value: fakeAi }]);
  indexer = app.get(SearchIndexer);
  admin = await signIn(adminPhone);
  doctor = await signIn(doctorPhone);
  await call('PATCH', '/v1/me', { displayName: 'Search Admin' });
  await call('PUT', `${A}/books/${book}`, { title: 'Search Book', edition: '1e', shortLabel: 'SB1', specialtyId: 'general-medicine' });
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Searching', pages: { from: 1, to: 50 } });
  // Other runs' topics in a shared database: start this file with every live topic indexed and embedded.
  for (let i = 0; i < 20 && (await indexer.tick(new Date())).backfilled + (await indexer.tick(new Date())).embedded > 0; i++);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('the search index follows the live version (ADR-0014)', () => {
  it('a draft is never indexed; publishing writes the passages in the same transaction, found by keywords at once', async () => {
    await call('POST', `${A}/import`, doc());
    expect(await rows()).toHaveLength(0);
    const p = await call('POST', `${A}/topics/${slug}/publish`, { contentHash: (await call('GET', `${A}/topics/${slug}/draft`)).json.draft.contentHash, note: 'Checked.' });
    expect(p.status).toBe(200);
    const rs = await rows();
    expect(rs.length).toBeGreaterThan(10);
    expect(rs.every((r) => !r.has_vector)).toBe(true);
    // Cut by block type: a table by row with its columns named, a pearl with its page, sections from the headings.
    expect(rs.filter((r) => r.anchor_id === 'b-kinds').map((r) => [r.part, r.text])).toEqual([
      ['r1', 'Kinds of sample data\nKind: Fixture; Used for: Tests'],
      ['r2', 'Kinds of sample data\nKind: Seed; Used for: Local databases'],
    ]);
    expect(rs.find((r) => r.anchor_id === 'b-pearl')).toMatchObject({ page_from: 11, block_type: 'pearl', section: expect.any(String) });
    // Questions by stem only; a case without its reveal.
    const q = rs.filter((r) => r.kind === 'question');
    expect(q.map((r) => r.anchor_id).sort()).toEqual(['q-definition', 'q-order']);
    expect(q.find((r) => r.anchor_id === 'q-definition')!.text).toBe('What is a fixture?');
    const all = rs.map((r) => r.text).join('\n');
    expect(all).not.toContain('Fixed sample data'); // an option
    expect(all).not.toContain('The first block.'); // the case's reveal
    expect(rs.find((r) => r.anchor_id === 'b-case')!.text).toContain('What does it read first?');
    expect(rs.some((r) => r.anchor_id === 'q-definition-check')).toBe(false);
    // Keywords work before any vector: exact words and English stems.
    const hits = await sql<Json[]>`select anchor_id from content.search_passages p join content.topics t on t.id = p.topic_id and t.live_version_id = p.version_id
      where t.slug = ${slug} and p.tsv @@ websearch_to_tsquery('english', 'fixtures read order')`;
    expect(hits.map((h) => h.anchor_id)).toContain('b-pearl');
  });

  it('the indexer embeds each passage once, as topic — section — text, and the status says so', async () => {
    embedded.length = 0;
    const t = await indexer.tick(new Date());
    expect(t).toMatchObject({ embedded: (await rows()).length, failed: 0, skipped: null });
    expect((await rows()).every((r) => r.has_vector)).toBe(true);
    expect(embedded.some((e) => e.startsWith('Sample topic: how a fixture note is built — ') && e.includes('Fixtures are read in order'))).toBe(true);
    expect((await indexer.tick(new Date())).embedded).toBe(0);
    const s = await call('GET', routes.search.indexStatus.path);
    expect(s.json).toMatchObject({ model: 'gemini-embedding-001', waiting: 0, failing: 0 });
    expect(s.json.embedded).toBe(s.json.passages);
  });

  it('a republish keeps the vectors of unchanged passages and drops the old version’s rows', async () => {
    const before = await rows();
    const p = await publish(doc((d) => (d.blocks.find((b: Json) => b.id === 'b-pearl').content = 'Fixtures are always read in reading order.')));
    expect(p.status).toBe(200);
    const after = await rows();
    expect(new Set(after.map((r) => r.version_id)).size).toBe(1);
    expect(after[0]!.version_id).not.toBe(before[0]!.version_id);
    expect(after.filter((r) => !r.has_vector).map((r) => r.anchor_id)).toEqual(['b-pearl']);
    embedded.length = 0;
    expect((await indexer.tick(new Date())).embedded).toBe(1);
    expect(embedded).toHaveLength(1);
  });

  it('a passage the model refuses is found by halving its batch and left after five tries; an outage backs off instead', async () => {
    await sql`update content.search_passages set embedding = null, embed_model = null where topic_id = (select id from content.topics where slug = ${slug})`;
    refuse = (t) => (t.includes('What is a fixture?') ? 'AI_REJECTED' : null);
    const first = await indexer.tick(new Date());
    expect(first.failed).toBe(1);
    expect(first.embedded).toBe((await rows()).length - 1);
    for (let i = 0; i < 4; i++) await indexer.tick(new Date());
    expect((await rows()).find((r) => r.anchor_id === 'q-definition')!.embed_failures).toBe(5);
    expect((await indexer.tick(new Date())).failed).toBe(0); // left alone now
    expect((await call('GET', routes.search.indexStatus.path)).json.failing).toBeGreaterThanOrEqual(1);
    // An outage is not the passage's fault: no failure is counted, and the indexer waits before asking again.
    await sql`update content.search_passages set embedding = null, embed_model = null, embed_failures = 0 where topic_id = (select id from content.topics where slug = ${slug})`;
    refuse = () => 'AI_UNAVAILABLE';
    expect(await indexer.tick(new Date())).toMatchObject({ embedded: 0, failed: 0 });
    expect((await indexer.tick(new Date())).skipped).toBe('backoff');
    expect((await rows()).every((r) => r.embed_failures === 0)).toBe(true);
    refuse = () => null;
    for (let i = 0; i < 3; i++) await indexer.tick(new Date());
    expect((await rows()).every((r) => r.has_vector)).toBe(true);
  });

  it('a live version with no passages (published before search, or by an older replica) is backfilled by the tick', async () => {
    await sql`delete from content.search_passages where topic_id = (select id from content.topics where slug = ${slug})`;
    const t = await indexer.tick(new Date());
    expect(t.backfilled).toBeGreaterThanOrEqual(1);
    expect((await rows()).length).toBeGreaterThan(10);
  });

  it('only admins see the index or reindex; a reindex drops vectors and the next tick embeds them again', async () => {
    expect((await call('GET', routes.search.indexStatus.path, undefined, '')).status).toBe(401);
    expect((await call('GET', routes.search.indexStatus.path, undefined, doctor)).status).toBe(403);
    expect((await call('POST', routes.search.reindex.path, {}, doctor)).status).toBe(403);
    expect((await call('POST', routes.search.reindex.path, { topic: 'no-such-topic' })).status).toBe(404);
    await indexer.tick(new Date());
    const r = await call('POST', routes.search.reindex.path, { topic: slug });
    expect(r.status).toBe(200);
    expect(r.json.reset).toBe((await rows()).length);
    expect((await rows()).every((x) => !x.has_vector)).toBe(true);
    await indexer.tick(new Date());
    expect((await rows()).every((x) => x.has_vector)).toBe(true);
  });

  it('withdrawing takes the topic out of the index in the same transaction', async () => {
    expect((await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'Testing search.' })).status).toBe(200);
    expect(await rows()).toHaveLength(0);
    expect((await indexer.tick(new Date())).backfilled).toBe(0);
  });
});
