import { createHash, randomBytes } from 'node:crypto';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { BookContentsFile, canonicalContents, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { REVIEWED } from '../src/modules/content/service/reviewed-contents';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const adminPhone = `+91964${run.slice(1)}`;
const shelf = `mcp-shelf-${run}`;
const CLAUDE = 'https://claude.ai/api/mcp/auth_callback';
const section = { number: 1, title: 'Basics', chapters: [{ number: 1, title: 'One', startPage: 1 }, { number: 2, title: 'Two', startPage: 11 }] };
/** A small book's contents file; its notes on source and checking are whatever the sender typed. */
const file = { schema: 1, slug: shelf, counts: { parts: 2, chapters: 3 }, source: { file: 'typed-by-the-model.pdf' }, verification: { checkedBy: 'Dr Nobody' }, parts: [{ number: 1, title: 'Foundations', sections: [section] }, { number: 2, title: 'Practice', chapters: [{ number: 3, title: 'Three', startPage: 21 }] }] };
const hash = createHash('sha256').update(canonicalContents(BookContentsFile.parse(file))).digest('hex');

let app: NestFastifyApplication;
let sql: postgres.Sql;
let adminJwt = '';
let access = '';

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
const press = (asked: Json) => tool('confirm_change', { confirmationId: asked.structuredContent.view.confirmationId, cardKey: asked._meta['skillrx/cardKey'] });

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
  // This build records one reviewed contents file: the small book's.
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_MCP_ENABLED: true, ADMIN_MCP_WRITES_ENABLED: true, ADMIN_PHONES: [adminPhone] }, [{ token: REVIEWED, value: new Map([[shelf, hash]]) }]);
  await api('POST', '/v1/auth/start', { phone: adminPhone }, '');
  adminJwt = (await api('POST', '/v1/auth/verify', { phone: adminPhone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
  await api('PATCH', '/v1/me', { displayName: 'Shelf Admin' });
  access = await connect();
  expect((await api('PUT', `/v1/admin/content/books/${shelf}`, { title: 'Shelf Book', edition: '1e', shortLabel: 'SH1', specialtyId: 'general-medicine' })).status).toBe(200);
  expect((await api('PUT', `/v1/admin/content/books/${shelf}/chapters/2`, { title: 'two', pages: { from: 9, to: 30 } })).status).toBe(200);
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('an admin imports a book’s contents through the connector (R1-94)', () => {
  it('a copy that is not the reviewed file gets no card, and is not told what would pass', async () => {
    const retyped = await tool('import_book_contents', { file: { ...file, parts: [{ ...file.parts[0], title: 'Foundation' }, file.parts[1]] } });
    expect([retyped.isError, retyped.structuredContent.view.code, retyped._meta?.['skillrx/cardKey']]).toEqual([true, 'MCP_CONTENTS_INVALID', undefined]);
    expect(JSON.stringify(retyped)).toContain('not the reviewed contents file');
    expect(JSON.stringify(retyped)).not.toContain(hash);
    const broken = await tool('import_book_contents', { file: { ...file, counts: { parts: 2, chapters: 4 } } });
    expect([broken.isError, broken.structuredContent.view.code]).toEqual([true, 'MCP_CONTENTS_INVALID']);
    expect(JSON.stringify(broken.content)).toContain('counts.chapters');
    const noBook = await tool('import_book_contents', { file: { ...file, slug: `no-shelf-${run}` } });
    expect([noBook.isError, noBook.structuredContent.view.code]).toEqual([true, 'MCP_CONTENTS_INVALID']);
    expect((await tool('get_book_contents', { book: shelf })).structuredContent.view.subtitle).toBe('Contents never imported');
  });

  it('the card says only what the server found, the admin confirms on it, and a card made before the book moved is refused', async () => {
    const asked = await tool('import_book_contents', { file });
    expect(asked.structuredContent.view).toMatchObject({ kind: 'confirm', tier: 'live' });
    expect(asked.structuredContent.view.facts).toEqual([
      { label: 'File', value: `The reviewed contents file this build records for ${shelf} (${hash.slice(0, 12)})` },
      { label: 'Parts', value: '2 (2 new, 0 changed)' },
      { label: 'Sections', value: '1 (1 new, 0 changed)' },
      { label: 'Chapters', value: '3 (2 new, 1 changed)' },
    ]);
    // Nothing the sender typed about the file's source or who checked it is on the card or in the audit trail.
    expect(JSON.stringify(asked)).not.toMatch(/Dr Nobody|typed-by-the-model/);
    // Learners will see it: the model's confirm alone is refused.
    const modelOnly = await tool('confirm_change', { confirmationId: asked.structuredContent.view.confirmationId });
    expect([modelOnly.isError, modelOnly.structuredContent.view.code]).toEqual([true, 'MCP_CONFIRM_ON_CARD']);
    // The book moves before the admin presses the button: the card's import is refused, nothing is written.
    expect((await api('PUT', `/v1/admin/content/books/${shelf}/chapters/2`, { title: 'two', pages: { from: 9, to: 31 } })).status).toBe(200);
    const late = await press(asked);
    expect(JSON.stringify(late.structuredContent.view)).toContain('Preview the file again');
    expect((await api('GET', `/v1/admin/content/books/${shelf}/contents`)).json).toMatchObject({ imported: null, parts: [] });

    const again = await tool('import_book_contents', { file });
    expect((await press(again)).structuredContent.view.title).toBe('Done');
    const shown = (await tool('get_book_contents', { book: shelf })).structuredContent.view;
    expect(shown.table.rows).toEqual([['1', 'Foundations', '1', '2'], ['2', 'Practice', '—', '1']]);
    expect(shown.subtitle).toContain(hash.slice(0, 12));
    expect((await tool('get_book_contents', { book: shelf, part: 1 })).structuredContent.view.table.rows).toEqual([['1', 'One', 'pp. 1–10', '1', '—'], ['2', 'Two', 'pp. 11–20', '1', '—']]);
    const [row] = await sql<Json[]>`select detail from content.audit where target = ${'book:' + shelf} and action = 'content.book.contents.import'`;
    expect(JSON.stringify(row!.detail)).not.toMatch(/Dr Nobody|typed-by-the-model/);
  });

  it('the same file again has nothing to confirm, and a chapter is no longer saved on its own', async () => {
    const again = await tool('import_book_contents', { file });
    expect([again.isError, again.structuredContent.view.code]).toEqual([true, 'MCP_NOTHING_TO_CHANGE']);
    const byHand = await tool('upsert_chapter', { book: shelf, number: 2, title: 'By hand', pages: { from: 1, to: 2 } });
    expect([byHand.isError, byHand.structuredContent.view.code]).toEqual([true, 'MCP_BOOK_IMPORTED']);
    expect((await tool('get_book_contents', { book: shelf, part: 1 })).structuredContent.view.table.rows[1][1]).toBe('Two');
  });
});
