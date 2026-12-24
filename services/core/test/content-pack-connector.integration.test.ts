import { createHash, randomBytes } from 'node:crypto';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CONTENT_PACK } from '../src/modules/content/repository/pack';
import { FileContentPack } from '../src/modules/content/repository/pack.files';
import { hashDocument } from '../src/modules/content/service/hash';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91964${run.slice(1)}`; // 96… is a mobile range (83… and 82… are not, for some runs)
const doctorPhone = `+91965${run.slice(1)}`;
const book = `pack-book-${run}`;
const CLAUDE = 'https://claude.ai/api/mcp/auth_callback';
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const doc = (slug: string, order: number): Json => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug, book, order });
  return d;
};

/** A pack on disk, as a build ships it. Each `ship` is a new build: the reader's list is made once per build. */
const root = mkdtempSync(join(tmpdir(), 'pack-'));
let pack: FileContentPack;
const ship = (docs: Json[], raw: Record<string, string> = {}) => {
  rmSync(join(root, 'medicine'), { recursive: true, force: true });
  mkdirSync(join(root, 'medicine'), { recursive: true });
  writeFileSync(join(root, 'medicine', 'book.json'), '{}');
  writeFileSync(join(root, 'medicine', 'x.contents.json'), '{}');
  for (const d of docs) writeFileSync(join(root, 'medicine', `${d.topic.slug}.json`), JSON.stringify(d));
  for (const [f, text] of Object.entries(raw)) writeFileSync(join(root, 'medicine', f), text);
  pack = new FileContentPack(hashDocument, root);
};

let app: NestFastifyApplication;
let sql: postgres.Sql;
let adminJwt = '';
let doctorJwt = '';
let access = '';

const inject = (opts: { method: string; url: string; payload?: unknown; headers?: Record<string, string> }) => app.getHttpAdapter().getInstance().inject(opts as never);
const api = async (method: string, path: string, body?: unknown, token = adminJwt) => {
  const res = await inject({ method, url: path, payload: body, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode as number, json: (res.body ? res.json() : null) as Json };
};
const signIn = async (phone: string): Promise<string> => {
  await api('POST', '/v1/auth/start', { phone }, '');
  return (await api('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
let rpcId = 1;
const tool = async (name: string, args: Json = {}) => {
  const headers = { authorization: `Bearer ${access}`, accept: 'application/json, text/event-stream', 'content-type': 'application/json', 'mcp-protocol-version': '2025-06-18' };
  const res = await inject({ method: 'POST', url: '/mcp', payload: { jsonrpc: '2.0', id: rpcId++, method: 'tools/call', params: { name, arguments: args } }, headers });
  return res.json().result as Json;
};
const id = (asked: Json) => asked.structuredContent.view.confirmationId as string;
const press = (asked: Json) => tool('confirm_change', { confirmationId: id(asked), cardKey: asked._meta['skillrx/cardKey'] });

/** The OAuth dance of `admin-mcp.integration.test.ts`, without its assertions: a client, the admin's allow, the token. */
async function connect(): Promise<string> {
  const clientId = (await inject({ method: 'POST', url: '/oauth/register', payload: { client_name: 'Claude', redirect_uris: [CLAUDE] } })).json().client_id as string;
  const verifier = randomBytes(32).toString('base64url');
  const q = new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: CLAUDE, code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256', state: 's' });
  const auth = await inject({ method: 'GET', url: `/oauth/authorize?${q}` });
  const requestId = new URL(auth.headers.location as string).searchParams.get('request')!;
  const allow = await api('POST', '/v1/ops/mcp/authorize', { requestId, decision: 'allow' });
  const code = new URL(allow.json.redirectTo as string).searchParams.get('code')!;
  const body = new URLSearchParams({ grant_type: 'authorization_code', code, redirect_uri: CLAUDE, client_id: clientId, code_verifier: verifier }).toString();
  const tok = await inject({ method: 'POST', url: '/oauth/token', payload: body, headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  expect(tok.statusCode).toBe(200);
  return tok.json().access_token as string;
}

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_MCP_ENABLED: true, ADMIN_MCP_WRITES_ENABLED: true, ADMIN_PHONES: [adminPhone] }, [{ token: CONTENT_PACK, value: { list: () => pack.list(), read: (s: string) => pack.read(s) } }]);
  adminJwt = await signIn(adminPhone);
  doctorJwt = await signIn(doctorPhone);
  await api('PATCH', '/v1/me', { displayName: 'Pack Admin' });
  access = await connect();
  expect((await api('PUT', `/v1/admin/content/books/${book}`, { title: 'Pack Book', edition: '1e', shortLabel: 'PB1', specialtyId: 'general-medicine' })).status).toBe(200);
  expect((await api('PUT', `/v1/admin/content/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } })).status).toBe(200);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
  rmSync(root, { recursive: true, force: true });
});

describe('an admin loads the repository’s notes as drafts through the connector', () => {
  const [a, b] = [`pack-a-${run}`, `pack-b-${run}`];
  /** The fixture with one paragraph's first word linked: the same words. */
  const linked = (slug: string, order: number, concept: string): Json => {
    const d = doc(slug, order);
    d.blocks.find((x: Json) => x.id === 'b-cycle').content = [{ text: 'Write', concept }, { text: ', then read, then check.' }];
    return d;
  };
  const text = (r: Json) => JSON.stringify(r);
  const stored = async (slug: string) => (await api('GET', `/v1/admin/content/topics/${slug}`)).json;

  it('loads new notes as drafts exactly as shipped, and learners see none of them', async () => {
    ship([doc(a, 1), doc(b, 2)], { 'broken.json': '{"topic":' });
    const asked = await tool('load_topic_drafts', { book, limit: 1 });
    expect(asked.structuredContent.view.headline ?? asked.structuredContent.view.title).toContain('Load 1 note');
    expect(text(asked)).toContain('1 for the next card');
    expect(text(asked)).toContain('medicine/broken.json');
    expect((await stored(a)).topic).toBeUndefined(); // a preview writes nothing
    expect((await tool('confirm_change', { confirmationId: id(asked) })).structuredContent.view.title).toBe('Done');
    expect((await stored(a)).topic.draft.contentHash).toBe((await pack.read(a))!.entry.contentHash);
    expect((await api('GET', `/v1/topics/${a}`, undefined, doctorJwt)).status).toBe(404);
    // The next card takes the next note: the first is waiting now.
    expect((await tool('confirm_change', { confirmationId: id(await tool('load_topic_drafts', { book })) })).structuredContent.view.title).toBe('Done');
    const none = await tool('load_topic_drafts', { slugs: [a] });
    expect(none.isError).toBe(true);
    expect(text(none)).toContain('already waiting as a draft');
    expect((await press(await tool('publish_topics', { book, note: 'Read in full' }))).structuredContent.view.title).toBe('Done');
  });

  it('a build whose notes only gain links says so, and one that changes words waits to be named', async () => {
    const reworded = doc(b, 2);
    reworded.topic.title = 'Another title';
    ship([linked(a, 1, `pack-concept-${run}`), reworded]);
    const list = (await api('GET', '/v1/admin/content/pack')).json.topics as Json[];
    expect(list.map((t) => [t.slug, t.state])).toEqual([[a, 'changed'], [b, 'changed']]);
    const asked = await tool('load_topic_drafts', { book });
    expect(text(asked)).toContain('only concepts and their links change · 2 links');
    expect(text(asked)).toContain('Load 1 note');
    expect(text(asked)).toContain(`Left out ${b}: its wording differs`);
    expect(text(await tool('load_topic_drafts', { slugs: [b] }))).toContain(`The wording changes in 1: ${b}`);
    expect((await tool('confirm_change', { confirmationId: id(asked) })).structuredContent.view.title).toBe('Done');
    expect((await stored(a)).topic).toMatchObject({ live: { version: 1 }, draft: { version: 2 } });
  });

  it('never loads over an open draft, nor text the server has moved on from', async () => {
    ship([doc(a, 1)]);
    const state = async () => ((await api('GET', '/v1/admin/content/pack')).json.topics as Json[])[0]!.state;
    expect(await state()).toBe('live');
    const other = doc(a, 1);
    other.topic.title = 'A third title';
    ship([other]);
    expect(await state()).toBe('draft_open');
    expect(text(await tool('load_topic_drafts', { slugs: [a] }))).toContain('another draft is open');
    expect((await press(await tool('publish_topics', { slugs: [a], note: 'Read' }))).structuredContent.view.title).toBe('Done');
    ship([doc(a, 1)]);
    expect(await state()).toBe('earlier');
    const v2 = (await api('GET', `/v1/admin/content/pack/${a}`)).json;
    expect((await api('POST', `/v1/admin/content/pack/${a}/draft`, { contentHash: v2.contentHash, liveHash: v2.live.contentHash })).status).toBe(409);
    // b's correction is signed off, then a build ships b's old words with links added: a new text, and the older one.
    const corrected = doc(b, 2);
    corrected.topic.title = 'A corrected title';
    ship([corrected]);
    await tool('confirm_change', { confirmationId: id(await tool('load_topic_drafts', { slugs: [b] })) });
    expect((await press(await tool('publish_topics', { slugs: [b], note: 'Read' }))).structuredContent.view.title).toBe('Done');
    ship([linked(b, 2, `pack-concept-${run}`)]);
    expect(await state()).toBe('changed');
    expect(text(await tool('load_topic_drafts', { book }))).toContain('may be the newer one');
  });

  it('refuses a load when the build or the live version moved since the preview, and anyone but an admin', async () => {
    const next = doc(a, 1);
    next.topic.title = 'A fourth title';
    ship([next]);
    const d = (await api('GET', `/v1/admin/content/pack/${a}`)).json;
    const at = `/v1/admin/content/pack/${a}/draft`;
    expect((await api('POST', at, { contentHash: 'f'.repeat(64), liveHash: d.live.contentHash })).status).toBe(409);
    expect((await api('POST', at, { contentHash: d.contentHash, liveHash: null })).status).toBe(409);
    expect((await api('GET', '/v1/admin/content/pack', undefined, doctorJwt)).status).toBe(403);
    expect((await api('POST', at, { contentHash: d.contentHash, liveHash: d.live.contentHash }, doctorJwt)).status).toBe(403);
    expect((await api('GET', `/v1/admin/content/pack/pack-none-${run}`)).status).toBe(404);
    expect((await stored(a)).topic.draft).toBeNull();
    expect((await api('POST', at, { contentHash: d.contentHash, liveHash: d.live.contentHash })).status).toBe(200);
  });
});

describe('the pack this repository ships', () => {
  it('is found from the running code, and every note in it can be read', async () => {
    const { entries, unreadable } = await new FileContentPack(hashDocument).list();
    expect(entries.length).toBeGreaterThan(500);
    expect(unreadable).toEqual([]);
  }, 60_000);
});
