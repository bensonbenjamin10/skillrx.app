import { createHash, randomBytes } from 'node:crypto';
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

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91981${run.slice(1)}`; // 98… is always a mobile range (83… and 82… are not, for some runs)
const doctorPhone = `+91982${run.slice(1)}`;
const book = `bulk-book-${run}`;
const CLAUDE = 'https://claude.ai/api/mcp/auth_callback';
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const doc = (slug: string, order: number): Json => {
  const d = structuredClone(fixture);
  Object.assign(d.topic, { slug, book, order });
  return d;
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
const importDraft = async (d: Json) => expect((await tool('confirm_change', { confirmationId: id(await tool('import_topic_draft', { document: d })) })).structuredContent.view.title).toBe('Done');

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
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_MCP_ENABLED: true, ADMIN_MCP_WRITES_ENABLED: true, ADMIN_PHONES: [adminPhone] });
  adminJwt = await signIn(adminPhone);
  doctorJwt = await signIn(doctorPhone);
  await api('PATCH', '/v1/me', { displayName: 'Bulk Admin' });
  access = await connect();
  expect((await api('PUT', `/v1/admin/content/books/${book}`, { title: 'Bulk Book', edition: '1e', shortLabel: 'BB1', specialtyId: 'general-medicine' })).status).toBe(200);
  expect((await api('PUT', `/v1/admin/content/books/${book}/chapters/1`, { title: 'Fixtures', pages: { from: 1, to: 50 } })).status).toBe(200);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('an admin publishes the drafts waiting in bulk through the connector', () => {
  const ready = [`bulk-a-${run}`, `bulk-b-${run}`, `bulk-c-${run}`];
  const media = `bulk-media-${run}`;

  it('one card signs off a batch in book order; the next card takes the rest; a draft needing its own decision is left out', async () => {
    for (const [i, s] of ready.entries()) await importDraft(doc(s, i + 1));
    const m = doc(media, 9);
    m.blocks.splice(8, 0, { type: 'media-slot', id: 'b-slot', wants: 'video', brief: 'Thirty seconds of the cycle', teaches: 'the cycle' });
    await importDraft(m);

    const first = await tool('publish_topics', { book, note: 'Read in full', limit: 2 });
    expect(first.structuredContent.view).toMatchObject({ kind: 'confirm', tier: 'live', title: 'Sign off and publish 2 topics' });
    expect(first.structuredContent.view.facts.slice(0, 3)).toEqual([
      { label: 'Trust line will read', value: 'Reviewed by Bulk Admin' },
      { label: 'Review note', value: 'Read in full' },
      { label: 'Waiting', value: '4 draft(s); this card publishes 2, 0 left out, 2 for the next card' },
    ]);
    // Learners will see them: the model's confirm alone is refused, and nothing went live.
    const modelOnly = await tool('confirm_change', { confirmationId: id(first) });
    expect([modelOnly.isError, modelOnly.structuredContent.view.code]).toEqual([true, 'MCP_CONFIRM_ON_CARD']);
    expect((await api('GET', `/v1/topics/${ready[0]}`, undefined, doctorJwt)).status).toBe(404);
    expect((await press(first)).structuredContent.view.title).toBe('Done');
    for (const s of ready.slice(0, 2)) {
      const live = await api('GET', `/v1/topics/${s}`, undefined, doctorJwt);
      expect([s, live.status, live.json.trust?.reviewedBy]).toEqual([s, 200, 'Bulk Admin']);
    }
    expect((await api('GET', `/v1/topics/${ready[2]}`, undefined, doctorJwt)).status).toBe(404);

    const next = await tool('publish_topics', { book, note: 'Read in full' });
    expect(next.structuredContent.view.title).toBe('Sign off and publish 1 topic');
    expect(next.structuredContent.view.notes).toEqual([expect.stringMatching(new RegExp(`^Left out ${media}: media not live yet`)), expect.stringMatching(/in except/)]);
    expect((await press(next)).structuredContent.view.title).toBe('Done');
    expect((await api('GET', `/v1/topics/${ready[2]}`, undefined, doctorJwt)).status).toBe(200);
    expect((await api('GET', `/v1/topics/${media}`, undefined, doctorJwt)).status).toBe(404);

    const none = await tool('publish_topics', { book, note: 'Again' });
    expect([none.isError, none.structuredContent.view.code]).toEqual([true, 'MCP_NOTHING_TO_PUBLISH']);
  });

  it('a draft replaced after the card was made stops the batch there, and says which one and how many went live', async () => {
    const late = [`bulk-d-${run}`, `bulk-e-${run}`];
    for (const [i, s] of late.entries()) await importDraft(doc(s, 20 + i));
    const asked = await tool('publish_topics', { slugs: late, note: 'Read in full' });
    const changed = doc(late[1]!, 21);
    changed.topic.title = 'Changed after the card';
    const replaced = await tool('replace_topic_draft', { slug: late[1], document: changed });
    expect(replaced.isError, JSON.stringify(replaced.content)).toBeFalsy();
    expect((await tool('confirm_change', { confirmationId: id(replaced) })).structuredContent.view.title).toBe('Done');
    const out = await press(asked);
    expect(out.structuredContent.view.title).toBe('Stopped after 1 of 2');
    expect(out.content[0].text).toMatch(new RegExp(`^Stopped after 1 of 2: Publish ${late[1]} v\\d+: `));
    expect((await api('GET', `/v1/topics/${late[0]}`, undefined, doctorJwt)).status).toBe(200);
    expect((await api('GET', `/v1/topics/${late[1]}`, undefined, doctorJwt)).status).toBe(404);
    // Set aside, the rest of the queue goes on; a slug with no draft waiting is named, not dropped silently.
    const aside = await tool('publish_topics', { slugs: [...late, 'no-such-topic'], except: [late[1]!], note: 'Read in full' });
    expect([aside.isError, aside.structuredContent.view.code]).toEqual([true, 'MCP_NOTHING_WAITING']);
    const named = await tool('publish_topics', { slugs: [late[1]!, 'no-such-topic'], note: 'Read in full' });
    expect(named.structuredContent.view.notes).toEqual(expect.arrayContaining([`No draft waiting for no-such-topic.`]));
  });
});
