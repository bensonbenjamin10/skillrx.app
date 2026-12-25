import { createHash, randomBytes } from 'node:crypto';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import sharp from 'sharp';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { REMOTE_FILES, RemoteFileFailure, type RemoteFiles } from '../src/modules/content';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

/**
 * ADR-0024: the content head decides which picture goes in; the admin connector records its licence and never refuses
 * on it, and fetches from any public web address. The one fake here is the network: `web` stands for the internet
 * (a url it holds answers with that file), asked the same rule the real adapter is asked.
 */
const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91965${run.slice(1)}`;
const CLAUDE = 'https://claude.ai/api/mcp/auth_callback';

let app: NestFastifyApplication;
let sql: postgres.Sql;
let adminJwt = '';
let access = '';
const web = new Map<string, Buffer>();
const fetched: string[] = [];
const internet: RemoteFiles = {
  async fetch(u, o) {
    const problem = o.refuse(u);
    if (problem) throw new RemoteFileFailure('REMOTE_REFUSED', problem);
    fetched.push(String(u));
    const file = web.get(String(u));
    if (!file) throw new RemoteFileFailure('REMOTE_REFUSED', 'answered 404');
    return file;
  },
};

const inject = (opts: { method: string; url: string; payload?: unknown; headers?: Record<string, string> }) => app.getHttpAdapter().getInstance().inject(opts as never);
const api = async (method: string, path: string, body?: unknown, token = adminJwt) => {
  const res = await inject({ method, url: path, payload: body, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode as number, json: (res.body ? res.json() : null) as Json };
};
let rpcId = 1;
const tool = async (name: string, args: Json = {}) => {
  const headers = { authorization: `Bearer ${access}`, accept: 'application/json, text/event-stream', 'content-type': 'application/json', 'mcp-protocol-version': '2025-06-18' };
  const res = await inject({ method: 'POST', url: '/mcp', payload: { jsonrpc: '2.0', id: rpcId++, method: 'tools/call', params: { name, arguments: args } }, headers });
  return res.json().result as Json;
};
const confirm = (asked: Json) => tool('confirm_change', { confirmationId: asked.structuredContent.view.confirmationId });
const rowsOf = (listed: Json) => JSON.parse((listed.content[1].text as string).replace(/^[^[]*/, '')) as Json[];
const png = async (w: number, h: number, shade: number) => sharp({ create: { width: w, height: h, channels: 3, background: { r: shade % 250, g: Number(run) % 250, b: Math.floor(Number(run) / 250) % 250 } } }).png().toBuffer();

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
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_MCP_ENABLED: true, ADMIN_MCP_WRITES_ENABLED: true, ADMIN_PHONES: [adminPhone] }, [{ token: REMOTE_FILES, value: internet }]);
  await api('POST', '/v1/auth/start', { phone: adminPhone }, '');
  adminJwt = (await api('POST', '/v1/auth/verify', { phone: adminPhone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
  await api('PATCH', '/v1/me', { displayName: 'Content Head' });
  access = await connect();
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('the content head brings in the picture she chose (ADR-0024)', () => {
  const src = (licence: string, more: Json = {}) => ({ origin: 'open-licence', title: 'Endocarditis on echo', from: 'https://commons.wikimedia.org/wiki/File:Endocarditis_ultrasound.JPG', licence, credit: 'Koya D et al., via Wikimedia Commons', retrievedAt: '2026-12-14', ...more });

  it('a licence that is not on our list is recorded for the legal team, never refused; the picture comes from any public address', async () => {
    const id = `pic-by2-${run}`;
    const at = `https://images.some-journal.example.org/figures/${run}/fig-6.png`;
    web.set(at, await png(1000, 760, 1));
    const asked = await tool('import_image', { id, url: at, source: src('CC BY 2.0') });
    expect(asked.isError, JSON.stringify(asked.content)).toBeFalsy();
    const card = JSON.stringify(asked.structuredContent.view);
    expect(card).toContain('CC BY 2.0 (as the source states it; recorded for the legal team to clear)');
    expect(card).toContain('needs clearance');
    expect(card).toContain('Nothing is refused');
    expect(fetched).toEqual([]); // a preview fetches nothing

    const done = await confirm(asked);
    expect(done.isError, JSON.stringify(done.content)).toBeFalsy();
    expect(done.content[0].text).toMatch(new RegExp(`Pins: ${id} sha256 [0-9a-f]{64} width 1000 height 760`));
    expect(fetched).toEqual([at]);

    const listed = await tool('list_media', { id });
    expect(listed.structuredContent.view.table.rows[0]).toEqual(expect.arrayContaining([id, 'CC BY 2.0 (needs clearance)']));
    const [row] = rowsOf(listed);
    expect(row).toMatchObject({ id, licence: 'agreement', needsClearance: true, needsPermission: false, source: { licence: 'agreement', agreement: 'LEGAL-PENDING', stated: 'CC BY 2.0', origin: 'open-licence' } });
    // What sign-off will compare a note's block against is the recorded licence.
    const held = await api('POST', '/v1/admin/media/held', { sha256: [row!.asset.sha256] });
    expect(held.json.held).toEqual([expect.objectContaining({ licence: 'agreement', agreement: 'LEGAL-PENDING', credit: 'Koya D et al., via Wikimedia Commons' })]);
    // The audit row says what was stated, so the legal team's trail does not depend on the register alone.
    const [audit] = await sql<{ action: string; detail: Json }[]>`select action, detail from content.audit where target = ${'media:' + id}`;
    expect(audit).toMatchObject({ action: 'media.import', detail: { licence: 'agreement', agreement: 'LEGAL-PENDING', stated: 'CC BY 2.0' } });
  });

  it('a licence we know, in a person\'s words, is recorded by name; "all rights reserved" and "not stated" go in too', async () => {
    const cases: Array<[string, string, Json]> = [
      ['Creative Commons Attribution 4.0 International', 'cc-by-4.0', { needsClearance: false }],
      ['CC BY-NC-ND 4.0', 'cc-by-nc-nd-4.0', { needsClearance: false, needsPermission: true }],
      ['All rights reserved', 'agreement', { needsClearance: true, source: { agreement: 'LEGAL-PENDING', stated: 'All rights reserved' } }],
      ['not stated', 'agreement', { needsClearance: true, source: { stated: 'not stated' } }],
    ];
    for (const [i, [stated, licence, more]] of cases.entries()) {
      const id = `pic-l${i}-${run}`;
      const at = `https://cdn.any-site.example.org/${run}/${i}.png`;
      web.set(at, await png(900 + i, 700, 10 + i));
      const done = await confirm(await tool('import_image', { id, url: at, source: src(stated) }));
      expect(done.isError, `${stated}: ${JSON.stringify(done.content)}`).toBeFalsy();
      expect(rowsOf(await tool('list_media', { id }))[0], stated).toMatchObject({ id, licence, ...more });
    }
  });

  it('an agreement with its reference is recorded as given', async () => {
    const id = `pic-agr-${run}`;
    const at = `https://publisher.example.org/${run}/fig.png`;
    web.set(at, await png(1200, 700, 40));
    const done = await confirm(await tool('import_image', { id, url: at, source: src('agreement', { origin: 'licensed-book', agreement: 'MH-2026-014' }) }));
    expect(done.isError, JSON.stringify(done.content)).toBeFalsy();
    const [row] = rowsOf(await tool('list_media', { id }));
    expect(row).toMatchObject({ licence: 'agreement', needsClearance: false, source: { agreement: 'MH-2026-014' } });
    expect(row!.source.stated).toBeUndefined();
  });

  it('a record that is not whole is said at the preview, not after confirm', async () => {
    const at = `https://cdn.any-site.example.org/${run}/whole.png`;
    const both = await tool('import_image', { id: `pic-w1-${run}`, url: at, source: src('CC BY 4.0', { agreement: 'MH-2026-014' }) });
    expect([both.isError, both.structuredContent.view.code]).toEqual([true, 'MCP_SOURCE_NOT_WHOLE']);
    const redraw = await tool('import_image', { id: `pic-w2-${run}`, url: at, source: src('CC BY-ND 2.0', { origin: 'redrawn', redrawnFrom: 'Fig. 2' }) });
    expect([redraw.isError, JSON.stringify(redraw.content)]).toEqual([true, expect.stringContaining('no-derivatives')]);
  });

  it('the size and format checks stay, and an address on our own network is never fetched', async () => {
    const small = `https://cdn.any-site.example.org/${run}/small.png`;
    web.set(small, await png(400, 300, 60));
    const tooSmall = await confirm(await tool('import_image', { id: `pic-small-${run}`, url: small, source: src('CC BY 4.0') }));
    expect([tooSmall.isError, JSON.stringify(tooSmall.content)]).toEqual([true, expect.stringContaining('640')]);
    const page = `https://cdn.any-site.example.org/${run}/page.html`;
    web.set(page, Buffer.from('<html><body>not a picture</body></html>'));
    const notPicture = await confirm(await tool('import_image', { id: `pic-html-${run}`, url: page, source: src('CC BY 4.0') }));
    expect([notPicture.isError, JSON.stringify(notPicture.content)]).toEqual([true, expect.stringContaining('JPEG, PNG or WebP')]);

    const before = fetched.length;
    for (const inside of ['https://core.railway.internal/x.png', 'https://localhost/x.png', 'https://10.0.0.8/x.png', 'https://169.254.169.254/latest/meta-data', 'https://[fd12::8]/x.png', 'https://example.org:8443/x.png']) {
      const r = await confirm(await tool('import_image', { id: `pic-in-${run}`, url: inside, source: src('CC BY 4.0') }));
      expect(r.isError, inside).toBe(true);
    }
    expect(fetched.length).toBe(before);
    expect((await api('GET', `/v1/admin/media/pic-in-${run}`)).status).toBe(404);
  });

  it('a video\'s licence is stated the same way; a YouTube video is still YouTube\'s embed', async () => {
    const video = (source: Json, more: Json = {}) => ({ provider: 'youtube', ref: 'abcdefghij1', title: 'TEE of a vegetation', durationSec: 95, captions: true, transcript: `A mid-oesophageal view of the mitral valve (run ${run}).`, source: { title: 'TEE clip', credit: 'Video: Echo channel on YouTube', retrievedAt: '2026-12-14', ...source }, ...more });
    const wrong = await tool('import_video', { id: `vid-x-${run}`, video: video({ origin: 'own', licence: 'YouTube embed' }, { provider: 'vimeo', ref: '123456789' }) });
    expect([wrong.isError, wrong.structuredContent.view.code]).toEqual([true, 'MCP_VIDEO_NOT_WHOLE']);
    // Whatever its page states, a YouTube video plays in YouTube's player: recorded as its embed, the words kept.
    const asked = await tool('import_video', { id: `vid-yt-${run}`, video: video({ origin: 'youtube', licence: 'Standard YouTube Licence' }) });
    expect(JSON.stringify(asked.structuredContent.view)).toContain('its page states: Standard YouTube Licence');
    const ok = await confirm(asked);
    expect(ok.isError, JSON.stringify(ok.content)).toBeFalsy();
    expect(rowsOf(await tool('list_media', { id: `vid-yt-${run}` }))[0]).toMatchObject({ licence: 'youtube-embed', needsClearance: false, source: { origin: 'youtube', stated: 'Standard YouTube Licence' } });
    // A hosted recording under a licence that is not on our list: the preview records it for clearance instead of refusing.
    const hosted = await tool('import_video', { id: `vid-h-${run}`, video: video({ origin: 'partner', licence: 'Shared by the department, by email' }, { provider: 'vimeo', ref: '123456789' }) });
    expect(hosted.isError, JSON.stringify(hosted.content)).toBeFalsy();
    expect(JSON.stringify(hosted.structuredContent.view)).toContain('Shared by the department, by email (as the source states it; recorded for the legal team to clear)');
  });
});
