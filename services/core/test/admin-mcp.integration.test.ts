import { createHash, randomBytes } from 'node:crypto';
import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Env } from '../src/config/env';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+9193${run}`;
const doctorPhone = `+9192${run}`;
const book = `mcp-book-${run}`;
const slug = `mcp-topic-${run}`;
const CLAUDE = 'https://claude.ai/api/mcp/auth_callback';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
const doc = (): Json => {
  const d = structuredClone(fixture);
  d.topic.slug = slug;
  d.topic.book = book;
  return d;
};

const base = { DATABASE_URL: url, ADMIN_MCP_ENABLED: true, ADMIN_MCP_WRITES_ENABLED: true } satisfies Partial<Env> & Pick<Env, 'DATABASE_URL'>;
let app: NestFastifyApplication;
let sql: postgres.Sql;
let adminJwt = '';
let doctorJwt = '';
let adminId = '';

type InjectOpts = { method: string; url: string; payload?: unknown; headers?: Record<string, string> };
const inject = (on: NestFastifyApplication, opts: InjectOpts) => on.getHttpAdapter().getInstance().inject(opts as never);
const api = async (method: string, path: string, body?: unknown, token = adminJwt, on = app) => {
  const res = await inject(on, { method, url: path, payload: body, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode as number, json: (res.body ? res.json() : null) as Json };
};
const signIn = async (phone: string): Promise<string> => {
  await api('POST', '/v1/auth/start', { phone }, '');
  return (await api('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};

let rpcId = 1;
const mcp = async (token: string, method: string, params: Json = {}, on = app) => {
  const res = await inject(on, {
    method: 'POST',
    url: '/mcp',
    payload: { jsonrpc: '2.0', id: rpcId++, method, params },
    headers: { authorization: `Bearer ${token}`, accept: 'application/json, text/event-stream', 'content-type': 'application/json', 'mcp-protocol-version': '2025-06-18' },
  });
  return { status: res.statusCode as number, headers: res.headers, json: (res.body ? res.json() : null) as Json };
};
const tool = async (token: string, name: string, args: Json = {}, on = app) => (await mcp(token, 'tools/call', { name, arguments: args }, on)).json.result as Json;
const form = (o: Record<string, string>) => new URLSearchParams(o).toString();

/** Registers a client, gets an admin's allow on the consent route and exchanges the code: the whole OAuth dance. */
async function connect(on = app): Promise<{ access: string; refresh: string; clientId: string; tokenBody: Record<string, string> }> {
  const reg = await inject(on, { method: 'POST', url: '/oauth/register', payload: { client_name: 'Claude', redirect_uris: [CLAUDE] } });
  expect(reg.statusCode).toBe(201);
  const clientId = reg.json().client_id as string;
  const verifier = randomBytes(32).toString('base64url');
  const challenge = createHash('sha256').update(verifier).digest('base64url');
  const q = new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: CLAUDE, code_challenge: challenge, code_challenge_method: 'S256', state: 'st-1' });
  const auth = await inject(on, { method: 'GET', url: `/oauth/authorize?${q}`, headers: { 'user-agent': UA } });
  expect(auth.statusCode).toBe(302);
  const consent = new URL(auth.headers.location as string);
  expect(consent.pathname).toBe('/connect-ai');
  const requestId = consent.searchParams.get('request')!;
  const view = await inject(on, { method: 'GET', url: `/v1/ops/mcp/requests/${requestId}`, headers: { authorization: `Bearer ${adminJwt}`, 'user-agent': UA } });
  expect(view.json()).toMatchObject({ app: 'claude', redirectUri: CLAUDE, writesEnabled: true, startedFrom: { browser: 'Chrome on macOS', sameAsThisBrowser: true } });
  expect(view.json().startedSecondsAgo).toBeLessThan(5);
  const allow = await api('POST', '/v1/ops/mcp/authorize', { requestId, decision: 'allow' }, adminJwt, on);
  expect(allow.status).toBe(200);
  const back = new URL(allow.json.redirectTo as string);
  expect(`${back.origin}${back.pathname}`).toBe(CLAUDE);
  expect(back.searchParams.get('state')).toBe('st-1');
  const code = back.searchParams.get('code')!;
  const tokenBody = { grant_type: 'authorization_code', code, redirect_uri: CLAUDE, client_id: clientId, code_verifier: verifier };
  const tok = await inject(on, { method: 'POST', url: '/oauth/token', payload: form(tokenBody), headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  expect(tok.statusCode).toBe(200);
  return { access: tok.json().access_token, refresh: tok.json().refresh_token, clientId, tokenBody };
}

/** Previews a write and confirms it; `proof` adds what the card would send (its key, or the typed code). */
async function change(token: string, name: string, args: Json, proof?: (meta: Json) => Json, on = app) {
  const preview = await tool(token, name, args, on);
  expect(preview.isError, JSON.stringify(preview.content)).toBeFalsy();
  const view = preview.structuredContent.view as Json;
  expect(view.kind).toBe('confirm');
  const confirmed = await tool(token, 'confirm_change', { confirmationId: view.confirmationId, ...(proof ? proof(preview._meta) : {}) }, on);
  return { preview, view, confirmed };
}
const cardButton = (m: Json) => ({ cardKey: m['skillrx/cardKey'] });
const typedFromCard = (m: Json) => ({ typedCode: m['skillrx/typedCode'] });

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ ...base, ADMIN_PHONES: [adminPhone] });
  adminJwt = await signIn(adminPhone);
  doctorJwt = await signIn(doctorPhone);
  adminId = (await api('PATCH', '/v1/me', { displayName: 'Connector Admin' })).json.id;
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('an admin connects Claude and runs content work through it', () => {
  let conn: { access: string; refresh: string; clientId: string; tokenBody: Record<string, string> };

  it('advertises its OAuth server and asks for a token', async () => {
    const meta = await inject(app, { method: 'GET', url: '/.well-known/oauth-authorization-server' });
    expect(meta.json()).toMatchObject({ code_challenge_methods_supported: ['S256'], registration_endpoint: expect.stringMatching(/\/oauth\/register$/) });
    expect((await inject(app, { method: 'GET', url: '/.well-known/oauth-protected-resource/mcp' })).json().resource).toMatch(/\/mcp$/);
    const anon = await inject(app, { method: 'POST', url: '/mcp', payload: { jsonrpc: '2.0', id: 1, method: 'tools/list' } });
    expect(anon.statusCode).toBe(401);
    expect(anon.headers['www-authenticate']).toMatch(/resource_metadata=".*\/\.well-known\/oauth-protected-resource\/mcp"/);
    expect((await inject(app, { method: 'GET', url: '/mcp' })).statusCode).toBe(405);
  });

  it('refuses a callback that is not Claude’s or ChatGPT’s, and a non-admin on the consent routes', async () => {
    const reg = await inject(app, { method: 'POST', url: '/oauth/register', payload: { redirect_uris: ['https://evil.example/cb'] } });
    expect([reg.statusCode, reg.json().error]).toEqual([400, 'invalid_redirect_uri']);
    expect((await api('GET', '/v1/ops/mcp/connections', undefined, doctorJwt)).status).toBe(403);
    expect((await api('POST', '/v1/ops/mcp/authorize', { requestId: crypto.randomUUID(), decision: 'allow' }, doctorJwt)).status).toBe(403);
  });

  it('completes the OAuth dance: register, authorize, allow, token', async () => {
    conn = await connect();
    expect(conn.access).toMatch(/^mcpat_/);
    const stored = await sql`select access_hash from ops.mcp_grants where doctor_id = ${adminId}`;
    expect(stored.length).toBeGreaterThan(0);
    expect(stored.every((r) => /^[0-9a-f]{64}$/.test(r.access_hash as string))).toBe(true);
  });

  it('initializes, lists its tools and runs a read tool', async () => {
    const init = await mcp(conn.access, 'initialize', { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } });
    expect(init.json.result.serverInfo.name).toBe('skillrx-admin');
    const names = ((await mcp(conn.access, 'tools/list')).json.result.tools as Json[]).map((t) => t.name);
    expect(names).toEqual(expect.arrayContaining(['who_am_i', 'list_topics', 'list_card_reports', 'list_note_reports', 'validate_topic', 'publish_topic', 'publish_topics', 'withdraw_topic', 'confirm_change', 'list_media', 'import_image', 'import_video', 'check_search_index', 'list_rx_reports', 'reindex_search', 'check_concepts', 'rebuild_concepts', 'try_search', 'probe_search', 'try_ask_rx', 'try_library_find', 'try_plan_with_rx', 'listen_script', 'listen_status', 'record_listen']));
    // Reported cards, read through the admin route (no doctor named).
    expect((await tool(conn.access, 'list_card_reports', { limit: 5 })).structuredContent.view.title).toBe('Reported cards');
    expect((await tool(conn.access, 'list_note_reports', { limit: 5 })).structuredContent.view.title).toBe('Errors reported in notes');
    // Rx's AI probe: no key in tests, so it says so (and calls nothing).
    const ai = (await tool(conn.access, 'check_ai')).structuredContent.view;
    expect(ai.title).toBe('Rx’s AI is not answering');
    expect(ai.facts[0].value).toBe('No AI key is set on this deployment');
    // The search index: counts for every live note; a retry preview refuses a note that is not live and changes nothing.
    const idx = await tool(conn.access, 'check_search_index');
    expect(idx.structuredContent.view.facts.map((f: Json) => f.label)).toContain('Findable by meaning');
    const retry = await tool(conn.access, 'reindex_search', {});
    expect(retry.structuredContent.view.title).toMatch(/Retry refused passages for every note/);
    const noTopic = await tool(conn.access, 'reindex_search', { topic: 'no-such-live-topic', mode: 'all' });
    expect([noTopic.isError, noTopic.structuredContent.view.code]).toEqual([true, 'NOT_FOUND']);
    // Concept links (R1-20c): the rows of live notes against their documents; a rewrite refuses a note that is not live
    // before proposing anything, and its Done card shows the rows it wrote (review M2).
    const rows = await tool(conn.access, 'check_concepts');
    expect([rows.isError ?? false, rows.structuredContent.view.facts.map((f: Json) => f.label)]).toEqual([false, expect.arrayContaining(['Live notes', 'Concepts taught', 'Links'])]);
    const notLive = await tool(conn.access, 'rebuild_concepts', { topic: 'no-such-live-topic' });
    expect([notLive.isError, notLive.structuredContent.view.code]).toEqual([true, 'NOT_FOUND']);
    const rewrite = await tool(conn.access, 'rebuild_concepts', {});
    expect(rewrite.structuredContent.view.title).toBe('Write the concept links of every live note again');
    const rewritten = (await tool(conn.access, 'confirm_change', { confirmationId: rewrite.structuredContent.view.confirmationId })).structuredContent.view;
    expect([rewritten.title, rewritten.after?.facts?.[0]?.label]).toEqual(['Done', 'Live notes']);
    // Reported answers of Rx, read through the admin route with its limit as a query value.
    expect((await tool(conn.access, 'list_rx_reports', { limit: 5 })).structuredContent.view.title).toBe('Reported Rx answers');
    // Trying search and Rx as the admin: the doctor's own routes. No AI key in tests, so search says words only and Rx does not answer.
    const tried = await tool(conn.access, 'try_search', { q: 'no such words here' });
    expect([tried.isError ?? false, tried.structuredContent.view.facts[1].value]).toEqual([false, 'did not run: words only']);
    const probed = await tool(conn.access, 'probe_search', { q: 'no such words here' });
    // The admin's own study and, with no depth chosen yet, every depth; a fresh database has no book there, an older one does.
    expect([probed.isError ?? false, probed.structuredContent.view.facts[0]]).toEqual([false, { label: 'Notes of', value: 'general-medicine, every depth' }]);
    const asked = await tool(conn.access, 'try_ask_rx', { question: 'What comes first?' });
    expect([asked.isError ?? false, asked.structuredContent.view.title]).toEqual([false, 'Rx did not answer']);
    // The Library's Find box reads the admin's own Library; this admin has not onboarded, so there is none to look in.
    const find = await tool(conn.access, 'try_library_find', { q: 'pneumonia' });
    expect([find.isError ?? false, find.structuredContent.view.title]).toEqual([false, 'No Library yet']);
    // Plan with Rx reads the admin's own plan; this admin has none, so nothing is asked of the model or counted.
    const planned = await tool(conn.access, 'try_plan_with_rx', { text: 'I’m off tomorrow' });
    expect([planned.isError ?? false, planned.structuredContent.view.title, (await sql`select count(*)::int as n from path.plan_says where doctor_id = ${adminId}`)[0]!.n]).toEqual([false, 'No plan to try this on', 0]);
    const noTopicGiven = await tool(conn.access, 'try_ask_rx', { question: 'What comes first?', block: 'b-1' });
    expect([noTopicGiven.isError, noTopicGiven.structuredContent.view.code]).toEqual([true, 'MCP_BAD_INPUT']);
    // A real ask each time (ADR-0015): never listed as read-only or repeatable, unlike a read.
    const listed = (await mcp(conn.access, 'tools/list')).json.result.tools as Json[];
    const hints = (n: string) => { const a = listed.find((t) => t.name === n)!.annotations; return [a.readOnlyHint, a.idempotentHint]; };
    expect([hints('try_ask_rx'), hints('try_plan_with_rx'), hints('try_search')]).toEqual([[false, false], [false, false], [true, true]]);
    const me = await tool(conn.access, 'who_am_i');
    expect(me.structuredContent.view.facts.find((f: Json) => f.label === 'Trust line name').value).toBe('Connector Admin');
    expect(me.content[1].text).toContain(adminId);
    const card = (await mcp(conn.access, 'resources/read', { uri: 'ui://skillrx-admin/card-v1.html' })).json.result.contents[0];
    expect(card.mimeType).toBe('text/html;profile=mcp-app');
  });

  it('previews a write, changes nothing until confirmed, then commits through the admin route with its audit row', async () => {
    const preview = await tool(conn.access, 'upsert_book', { slug: book, title: 'Connector Textbook', edition: '1e', shortLabel: 'CT1', specialtyId: 'general-medicine' });
    expect(preview.content[0].text).toMatch(/^Preview only/);
    expect((await sql`select count(*)::int as n from content.audit where target = ${`book:${book}`}`)[0]!.n).toBe(0);
    const id = preview.structuredContent.view.confirmationId as string;
    const done = await tool(conn.access, 'confirm_change', { confirmationId: id });
    expect(done.structuredContent.view.title).toBe('Done');
    expect((await sql`select count(*)::int as n from content.audit where target = ${`book:${book}`}`)[0]!.n).toBe(1);
    // A confirmation is single use: a replay reports the earlier outcome and writes nothing.
    const replay = await tool(conn.access, 'confirm_change', { confirmationId: id });
    expect(replay.content[0].text).toMatch(/already applied/);
    expect((await sql`select count(*)::int as n from content.audit where target = ${`book:${book}`}`)[0]!.n).toBe(1);
    const log = await sql`select tool, phase, outcome, trace_id from ops.mcp_tool_calls where doctor_id = ${adminId} and tool in ('upsert_book', 'confirm_change')`;
    expect(log.map((r) => `${r.tool}:${r.phase}:${r.outcome}`)).toEqual(expect.arrayContaining(['upsert_book:preview:ok', 'confirm_change:commit:ok']));
    expect(log.every((r) => r.trace_id && r.trace_id !== 'untraced')).toBe(true);
  });

  it('imports a draft, signs it off with the admin on the trust line, and learners see it', async () => {
    await change(conn.access, 'upsert_chapter', { book, number: 1, title: 'Fixtures', pages: { from: 1, to: 50 } });
    const bad = await tool(conn.access, 'validate_topic', { document: { ...doc(), blocks: [] } });
    expect(bad.structuredContent.view.title).toBe('Not ready to import');
    const imported = await change(conn.access, 'import_topic_draft', { document: doc() });
    expect(imported.confirmed.structuredContent.view.title).toBe('Done');
    expect((await api('GET', `/v1/topics/${slug}`, undefined, doctorJwt)).status).toBe(404);
    const draft = await tool(conn.access, 'get_topic_draft', { slug });
    const hash = draft.structuredContent.view.facts[0].value as string;
    // Learners will see it: the model's confirm alone is refused, and the card's key and code never reach the model.
    const asked = await tool(conn.access, 'publish_topic', { slug, note: 'Read in full', contentHash: hash });
    const seenByModel = JSON.stringify(asked.content) + JSON.stringify(asked.structuredContent);
    expect(asked._meta['skillrx/cardKey']).toMatch(/^mcpck_/);
    expect(seenByModel).not.toContain(asked._meta['skillrx/cardKey']);
    expect(seenByModel).not.toContain(asked._meta['skillrx/typedCode']);
    const modelOnly = await tool(conn.access, 'confirm_change', { confirmationId: asked.structuredContent.view.confirmationId });
    expect([modelOnly.isError, modelOnly.structuredContent.view.code]).toEqual([true, 'MCP_CONFIRM_ON_CARD']);
    expect((await api('GET', `/v1/topics/${slug}`, undefined, doctorJwt)).status).toBe(404);
    const byCode = await tool(conn.access, 'confirm_change', { confirmationId: asked.structuredContent.view.confirmationId, ...typedFromCard(asked._meta) });
    expect(byCode.structuredContent.view.title).toBe('Done');
    await change(conn.access, 'withdraw_topic', { slug, reason: 'Re-publish from the card' }, typedFromCard);
    await change(conn.access, 'import_topic_draft', { document: doc() });
    const again = (await tool(conn.access, 'get_topic_draft', { slug })).structuredContent.view.facts[0].value as string;
    const pub = await change(conn.access, 'publish_topic', { slug, note: 'Read in full', contentHash: again }, cardButton);
    expect(pub.view.tier).toBe('live');
    expect(pub.view.facts[0]).toEqual({ label: 'Trust line will read', value: 'Reviewed by Connector Admin' });
    expect(pub.confirmed.structuredContent.view.title).toBe('Done');
    const live = await api('GET', `/v1/topics/${slug}`, undefined, doctorJwt);
    expect([live.status, live.json.trust.reviewedBy]).toEqual([200, 'Connector Admin']);
    // One live note's index, by slug (a query value, never part of the path).
    const one = await tool(conn.access, 'check_search_index', { topic: slug });
    expect([one.isError ?? false, one.structuredContent.view.facts[0].label]).toEqual([false, 'Live notes indexed']);
    // What Listen will say (R1-25 P1): read from the live version, nothing recorded; a note that is not live is NOT_FOUND.
    const said = await tool(conn.access, 'listen_script', { slug, segment: 'pg' });
    expect([said.isError ?? false, said.structuredContent.view.facts[0].label, said.structuredContent.view.table.columns]).toEqual([false, 'Sections', ['Section', 'Item', 'Kind', 'Says']]);
    expect(said.structuredContent.view.table.rows.length).toBeGreaterThan(5);
    const unsaid = await tool(conn.access, 'listen_script', { slug: 'no-such-live-topic' });
    expect([unsaid.isError, unsaid.structuredContent.view.code]).toEqual([true, 'NOT_FOUND']);
    // Its recordings (R1-25 P2a): no voice is bound in this app, so the card says so; a re-record is previewed, and refused on confirm.
    const heard = await tool(conn.access, 'listen_status', { slug });
    expect([heard.isError ?? false, heard.structuredContent.view.facts[0]]).toEqual([false, { label: 'Standard voice', value: 'not bound on this server: nothing is recorded' }]);
    const rerecord = await tool(conn.access, 'record_listen', { slug });
    expect([rerecord.structuredContent.view.kind, rerecord.structuredContent.view.title]).toEqual(['confirm', `Try “${slug}”’s failed Listen files again`]);
    const refused = await tool(conn.access, 'confirm_change', { confirmationId: rerecord.structuredContent.view.confirmationId });
    expect([refused.structuredContent.view.title, refused.structuredContent.view.notes]).toEqual(['Not done', ['No standard voice is bound on this server.']]);
    expect((await tool(conn.access, 'listen_status', { slug: 'no-such-live-topic' })).structuredContent.view.code).toBe('NOT_FOUND');
  });

  it('a draft holding media says it cannot be signed off yet, and its sign-off is refused before any code card', async () => {
    const d = doc();
    const mediaSlug = `${d.topic.slug}-media`;
    d.topic.slug = mediaSlug;
    d.blocks.splice(8, 0, { type: 'media-slot', id: 'b-slot', wants: 'video', brief: 'Thirty seconds of the cycle', teaches: 'the cycle' });
    await change(conn.access, 'import_topic_draft', { document: d });
    const draft = await tool(conn.access, 'get_topic_draft', { slug: mediaSlug });
    expect(draft.structuredContent.view.facts).toEqual(expect.arrayContaining([{ label: 'Cannot be signed off yet', value: expect.stringMatching(/media slot/) }]));
    const asked = await tool(conn.access, 'publish_topic', { slug: mediaSlug, note: 'Read in full' });
    expect([asked.isError, asked.structuredContent.view.code]).toEqual([true, 'MCP_MEDIA_NOT_READY']);
    expect(asked._meta?.['skillrx/cardKey']).toBeUndefined();
  });

  it('lists the media library, and refuses to prepare an import under an id already taken', async () => {
    const png = (await sharp({ create: { width: 900, height: 700, channels: 3, background: { r: Number(run) % 250, g: Math.floor(Number(run) / 250) % 250, b: Math.floor(Number(run) / 62_500) % 250 } } }).png().toBuffer()).toString('base64');
    const id = `mcp-pic-${run}`;
    const source = { origin: 'own', title: 'Ours', licence: 'own', credit: 'SkillRx', retrievedAt: '2026-12-12' };
    expect((await api('PUT', `/v1/admin/media/images/${id}`, { data: png, source }, adminJwt)).status).toBe(200);
    const listed = await tool(conn.access, 'list_media', { kind: 'image' });
    const rows = JSON.parse((listed.content[1].text as string).replace(/^[^[]*/, '')) as Json[];
    expect(rows).toEqual(expect.arrayContaining([expect.objectContaining({ id, asset: expect.objectContaining({ width: 900, height: 700 }) })]));
    expect(listed.structuredContent.view.table.rows.some((r: string[]) => r[0] === id)).toBe(true);
    const one = await tool(conn.access, 'list_media', { id });
    const sha256 = (rows.find((r) => r.id === id)!.asset as Json).sha256 as string;
    expect(one.content[0].text).toContain(`${id} sha256 ${sha256} width 900 height 700`);
    expect(one.structuredContent.view.table.rows).toEqual([expect.arrayContaining([id, sha256])]);
    const taken = await tool(conn.access, 'import_image', { id, url: 'https://upload.wikimedia.org/wikipedia/commons/a/ab/x.png', source });
    expect([taken.isError, taken.structuredContent.view.code]).toEqual([true, 'MCP_MEDIA_ID_TAKEN']);
  });

  it('adds a YouTube video through a preview, then lists its pin', async () => {
    const id = `mcp-vid-${run}`;
    const video = {
      provider: 'youtube', ref: 'abcdefghij0', title: 'MR murmur', durationSec: 258, captions: true,
      transcript: `A pansystolic murmur heard best at the apex, radiating to the axilla (run ${run}).`,
      source: { origin: 'youtube', title: 'MR murmur', licence: 'youtube-embed', credit: 'Video: Heart Sounds on YouTube', from: 'https://www.youtube.com/watch?v=abcdefghij0', retrievedAt: '2026-12-12' },
    };
    const added = await change(conn.access, 'import_video', { id, video });
    expect(added.confirmed.content[0].text).toMatch(new RegExp(`^Done: .*Pins: ${id} \\(video\\) sha256 [0-9a-f]{64}\\.$`));
    const listed = await tool(conn.access, 'list_media', { kind: 'video' });
    const rows = JSON.parse((listed.content[1].text as string).replace(/^[^[]*/, '')) as Json[];
    expect(rows).toEqual(expect.arrayContaining([expect.objectContaining({ id, provider: 'youtube', durationSec: 258, video: expect.objectContaining({ id }) })]));
    expect(listed.structuredContent.view.table.rows.find((r: string[]) => r[0] === id)?.[2]).toBe('youtube 4:18');
  });

  it('withdraws only with the code from the card, which the model never sees; a wrong code cancels', async () => {
    const wrong = await tool(conn.access, 'withdraw_topic', { slug, reason: 'Testing the connector' });
    expect(wrong.structuredContent.view.needsCode).toBe(true);
    const code = wrong._meta['skillrx/typedCode'] as string;
    expect(code).toMatch(/^\d{4}$/);
    expect(JSON.stringify(wrong.content)).not.toContain(code);
    const bad = await tool(conn.access, 'confirm_change', { confirmationId: wrong.structuredContent.view.confirmationId, typedCode: code === '1234' ? '4321' : '1234' });
    expect(bad.isError).toBe(true);
    const retry = await tool(conn.access, 'confirm_change', { confirmationId: wrong.structuredContent.view.confirmationId, typedCode: code });
    expect(retry.isError).toBe(true); // cancelled for good
    expect((await api('GET', `/v1/topics/${slug}`, undefined, doctorJwt)).status).toBe(200);
    const ok = await change(conn.access, 'withdraw_topic', { slug, reason: 'Testing the connector' }, typedFromCard);
    expect(ok.confirmed.structuredContent.view.title).toBe('Done');
    expect((await api('GET', `/v1/topics/${slug}`, undefined, doctorJwt)).status).toBe(404);
  });

  it('rotates the refresh token, bound to its client; presenting the old one again ends the connection', async () => {
    const refresh = (token: string, clientId?: string) =>
      inject(app, { method: 'POST', url: '/oauth/token', payload: form({ grant_type: 'refresh_token', refresh_token: token, ...(clientId ? { client_id: clientId } : {}) }), headers: { 'content-type': 'application/x-www-form-urlencoded' } });
    expect((await refresh(conn.refresh, 'mcpc_someone_else_entirely')).json().error).toBe('invalid_grant');
    const next = await refresh(conn.refresh, conn.clientId);
    expect(next.statusCode).toBe(200);
    expect((await mcp(conn.access, 'tools/list')).status).toBe(401);
    expect((await mcp(next.json().access_token, 'tools/list')).status).toBe(200);
    // Reuse of a rotated-out token: someone holds a copy, so the whole grant ends, new tokens included.
    expect((await refresh(conn.refresh, conn.clientId)).json().error).toBe('invalid_grant');
    expect((await mcp(next.json().access_token, 'tools/list')).status).toBe(401);
    expect((await refresh(next.json().refresh_token, conn.clientId)).json().error).toBe('invalid_grant');
    conn = await connect();
  });

  it('a replayed authorization code is refused and ends the connection it minted', async () => {
    const replay = await inject(app, { method: 'POST', url: '/oauth/token', payload: form(conn.tokenBody), headers: { 'content-type': 'application/x-www-form-urlencoded' } });
    expect(replay.json().error).toBe('invalid_grant');
    expect((await mcp(conn.access, 'tools/list')).status).toBe(401);
    conn = await connect();
  });

  it('the credentials preview names the doctor and shows what they have now', async () => {
    await api('PATCH', '/v1/me', { displayName: 'Other Doctor' }, doctorJwt);
    const doctorId = (await api('GET', '/v1/me', undefined, doctorJwt)).json.id as string;
    const preview = await tool(conn.access, 'set_doctor_credentials', { doctorId, credentials: 'MD' });
    const facts = preview.structuredContent.view.facts as Json[];
    expect(preview.structuredContent.view.title).toBe('Set credentials for Other Doctor');
    expect(facts.find((f) => f.label === 'Credentials')).toMatchObject({ value: 'MD', before: '(none)' });
    expect(facts.find((f) => f.label === 'Trust line will read')?.value).toBe('Other Doctor, MD');
  });

  it('with writes off, write tools are hidden and refused; a demoted admin’s connections are revoked on the next call', async () => {
    const demoted = await buildTestApp({ ...base, ADMIN_PHONES: [] });
    const readOnly = await buildTestApp({ ...base, ADMIN_PHONES: [adminPhone], ADMIN_MCP_WRITES_ENABLED: false });
    const off = await buildTestApp({ ...base, ADMIN_PHONES: [adminPhone], ADMIN_MCP_ENABLED: false });
    try {
      const names = ((await mcp(conn.access, 'tools/list', {}, readOnly)).json.result.tools as Json[]).map((t) => t.name);
      expect(names).toContain('list_topics');
      expect(names).toContain('try_search');
      expect(names.filter((n) => n === 'try_ask_rx' || n === 'try_plan_with_rx')).toEqual([]); // each spends the admin's own day's count: off with writes (ADR-0015)
      expect(names.filter((n) => /^(upsert|import|replace|discard|publish|withdraw|set_|confirm)/.test(n))).toEqual([]);
      const refused = await tool(conn.access, 'upsert_book', { slug: book, title: 'X', edition: '1e', shortLabel: 'X', specialtyId: 'general-medicine' }, readOnly);
      expect(refused.isError).toBe(true);
      expect((await tool(conn.access, 'try_ask_rx', { question: 'What is a fixture?' }, readOnly)).isError).toBe(true);
      expect((await tool(conn.access, 'try_plan_with_rx', { text: 'I’m off tomorrow' }, readOnly)).isError).toBe(true);
      expect((await mcp(conn.access, 'tools/list', {}, off)).status).toBe(404);
      expect((await inject(off, { method: 'GET', url: '/.well-known/oauth-authorization-server' })).statusCode).toBe(404);
      expect((await mcp(conn.access, 'tools/list', {}, demoted)).status).toBe(401);
      // Revoked, not just refused: restoring the role does not bring the connection back.
      expect((await mcp(conn.access, 'tools/list')).status).toBe(401);
      expect((await sql`select count(*)::int as n from ops.mcp_grants where doctor_id = ${adminId} and revoked_at is null`)[0]!.n).toBe(0);
      conn = await connect();
    } finally {
      await Promise.all([demoted.close(), readOnly.close(), off.close()]);
    }
  });

  it('the admin sees and disconnects the connection; its token then stops working', async () => {
    expect((await mcp(conn.access, 'tools/list')).status).toBe(200);
    const list = await api('GET', '/v1/ops/mcp/connections');
    const mine = (list.json.connections as Json[]).filter((c) => c.app === 'claude');
    expect(mine.length).toBeGreaterThan(0);
    for (const c of mine) expect((await api('POST', `/v1/ops/mcp/connections/${c.id}/disconnect`)).status).toBe(200);
    expect((await mcp(conn.access, 'tools/list')).status).toBe(401);
  });
});
