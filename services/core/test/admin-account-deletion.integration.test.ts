import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Env } from '../src/config/env';
import { AccountDeletionService } from '../src/modules/identity';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

/**
 * Delete my account, the admin's door (R1-43 part 3, ADR-0019): a doctor asks the team from their own number, and an
 * admin starts, lists or withdraws the deletion, through the admin routes and through the connector's tools with the
 * confirm card. The same wait and the same rules as the doctor's own ask (test/account-deletion.integration.test.ts).
 */
type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const phone = (n: number) => `+9191${n}${run.slice(1)}`; // 910… to 919…
const ADMIN = phone(0);
const PROMOTED = phone(1);
const NOBODY = `+9190${run}`; // no test signs in from 90…
const DAY = 86_400_000;
const MIN = 60_000;
const CLAUDE = 'https://claude.ai/api/mcp/auth_callback';
const UA = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36';

const base = { DATABASE_URL: url, ADMIN_MCP_ENABLED: true, ADMIN_MCP_WRITES_ENABLED: true } satisfies Partial<Env> & Pick<Env, 'DATABASE_URL'>;
let app: NestFastifyApplication; // the admin is phone 0; a deletion waits 30 days
let promoting: NestFastifyApplication; // the same database, where phone 1 holds the admin role too
let instant: NestFastifyApplication; // the same database, set to delete at once
let sql: postgres.Sql;
let admin = { access: '', id: '' };
let token = ''; // the connector's access token

type InjectOpts = { method: string; url: string; payload?: unknown; headers?: Record<string, string> };
const inject = (on: NestFastifyApplication, opts: InjectOpts) => on.getHttpAdapter().getInstance().inject(opts as never);
const call = async (method: 'GET' | 'POST' | 'PATCH', path: string, body: unknown, jwt: string, on = app) => {
  const res = await inject(on, { method, url: path, payload: body, headers: jwt ? { authorization: `Bearer ${jwt}` } : {} });
  return { status: res.statusCode as number, json: (res.body ? res.json() : null) as Json };
};
const signIn = async (p: string): Promise<{ access: string; refresh: string; id: string }> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  const s = (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json;
  return { access: s.accessToken as string, refresh: s.refreshToken as string, id: s.doctor.id as string };
};
/** A doctor with a name, so cards and lists can be read for them. */
const doctor = async (n: number, name: string) => {
  const d = await signIn(phone(n));
  expect((await call('PATCH', '/v1/me', { displayName: name }, d.access)).status).toBe(200);
  return { ...d, phone: phone(n), last4: phone(n).slice(-4), name };
};
const code = (r: { status: number; json: Json }) => [r.status, r.json.error?.code];
const tick = (now: Date, on = app) => on.get(AccountDeletionService).tick(now);
const row = async (id: string) => (await sql`select state, requested_by, admin_id, due_on::text from identity.erasures where doctor_id = ${id}`)[0];
const exists = async (id: string) => (await sql`select 1 from identity.doctors where id = ${id}`).length === 1;
/** A moment after every request made in this file has fallen due. */
const later = (minutes = 0) => new Date(Date.now() + 32 * DAY + minutes * MIN);
const listed = async (id: string, on = app) => ((await call('GET', '/v1/admin/account-deletions', undefined, admin.access, on)).json.erasures as Json[]).find((e) => e.doctorId === id);

let rpcId = 1;
const tool = async (name: string, args: Json = {}, on = app): Promise<Json> => {
  const res = await inject(on, {
    method: 'POST',
    url: '/mcp',
    payload: { jsonrpc: '2.0', id: rpcId++, method: 'tools/call', params: { name, arguments: args } },
    headers: { authorization: `Bearer ${token}`, accept: 'application/json, text/event-stream', 'content-type': 'application/json', 'mcp-protocol-version': '2025-06-18' },
  });
  expect(res.statusCode).toBe(200);
  return res.json().result as Json;
};
const refused = (r: Json) => [r.isError, r.structuredContent.view.code];
const confirm = (preview: Json, proof: Json = {}, on = app) => tool('confirm_change', { confirmationId: preview.structuredContent.view.confirmationId, ...proof }, on);
const cardButton = (preview: Json) => ({ cardKey: preview._meta['skillrx/cardKey'] });
const fact = (r: Json, label: string) => (r.structuredContent.view.facts as Json[]).find((f) => f.label === label)?.value as string | undefined;

/** Registers a client, gets the admin's allow on the consent route and exchanges the code (test/admin-mcp walks each step). */
async function connect(): Promise<string> {
  const clientId = (await inject(app, { method: 'POST', url: '/oauth/register', payload: { client_name: 'Claude', redirect_uris: [CLAUDE] } })).json().client_id as string;
  const verifier = randomBytes(32).toString('base64url');
  const q = new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: CLAUDE, code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256', state: 'st-1' });
  const auth = await inject(app, { method: 'GET', url: `/oauth/authorize?${q}`, headers: { 'user-agent': UA } });
  const requestId = new URL(auth.headers.location as string).searchParams.get('request')!;
  const allow = await call('POST', '/v1/ops/mcp/authorize', { requestId, decision: 'allow' }, admin.access);
  expect(allow.status).toBe(200);
  const body = { grant_type: 'authorization_code', code: new URL(allow.json.redirectTo as string).searchParams.get('code')!, redirect_uri: CLAUDE, client_id: clientId, code_verifier: verifier };
  const tok = await inject(app, { method: 'POST', url: '/oauth/token', payload: new URLSearchParams(body).toString(), headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  expect(tok.statusCode).toBe(200);
  return tok.json().access_token as string;
}

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ ...base, ADMIN_PHONES: [ADMIN] });
  promoting = await buildTestApp({ ...base, ADMIN_PHONES: [ADMIN, PROMOTED] });
  instant = await buildTestApp({ ...base, ADMIN_PHONES: [ADMIN], ACCOUNT_DELETION_WINDOW_DAYS: 0 });
  admin = await signIn(ADMIN);
  await call('PATCH', '/v1/me', { displayName: 'Deletion Desk' }, admin.access);
  token = await connect();
});
afterAll(async () => {
  for (const a of [app, promoting, instant]) await a?.close();
  await sql?.end();
});

describe('the admin routes', () => {
  it('are an admin’s only', async () => {
    const d = await doctor(2, 'Not An Admin');
    for (const [method, path, body] of [
      ['GET', '/v1/admin/account-deletions', undefined],
      ['POST', '/v1/admin/account-deletions/preview', { phone: ADMIN }],
      ['POST', `/v1/admin/doctors/${admin.id}/deletion`, { requestId: randomUUID() }],
      ['POST', `/v1/admin/doctors/${admin.id}/deletion/keep`, undefined],
    ] as const) {
      expect(code(await call(method, path, body, d.access)), path).toEqual([403, 'FORBIDDEN']);
      expect((await call(method, path, body, '')).status, path).toBe(401);
    }
  });

  it('find the account by its number however it is typed, and say plainly when there is none', async () => {
    const d = await doctor(3, 'Typed Number');
    const national = d.phone.slice(3);
    for (const typed of [d.phone, national, `${national.slice(0, 5)} ${national.slice(5)}`, `+91 ${national.slice(0, 5)}-${national.slice(5)}`, ` 0${national} `]) {
      const r = await call('POST', '/v1/admin/account-deletions/preview', { phone: typed }, admin.access);
      expect([r.status, r.json.doctorId, r.json.displayName, r.json.phoneLast4], typed).toEqual([200, d.id, 'Typed Number', d.last4]);
      expect(r.json.deletion).toMatchObject({ windowDays: 30, request: null, plan: null, duties: false });
      expect(r.json.requestedBy).toBeNull();
    }
    expect(JSON.stringify((await call('POST', '/v1/admin/account-deletions/preview', { phone: d.phone }, admin.access)).json)).not.toContain(national);
    expect(code(await call('POST', '/v1/admin/account-deletions/preview', { phone: NOBODY }, admin.access))).toEqual([404, 'NOT_FOUND']);
    expect(code(await call('POST', '/v1/admin/account-deletions/preview', { phone: '12345 67890' }, admin.access))).toEqual([400, 'VALIDATION_FAILED']);
    expect(code(await call('POST', '/v1/admin/account-deletions/preview', { phone: d.phone, doctorId: d.id }, admin.access))).toEqual([400, 'VALIDATION_FAILED']);
    expect((await call('POST', '/v1/admin/account-deletions/preview', { phone: ADMIN }, admin.access)).json.deletion.duties).toBe(true);
  });

  it('make the ask for a doctor, recorded as the admin’s: signed out everywhere, the same wait, and Keep from either side', async () => {
    const d = await doctor(4, 'Asked The Team');
    const requestId = randomUUID();
    const asked = await call('POST', `/v1/admin/doctors/${d.id}/deletion`, { requestId }, admin.access);
    expect(asked.status).toBe(200);
    expect(await row(d.id)).toMatchObject({ state: 'pending', requested_by: 'admin', admin_id: admin.id, due_on: asked.json.dueOn });
    expect(code(await call('POST', '/v1/auth/refresh', { refreshToken: d.refresh }, ''))).toEqual([401, 'UNAUTHENTICATED']);
    // The same ask again, and another one: the request that stands is the answer.
    expect((await call('POST', `/v1/admin/doctors/${d.id}/deletion`, { requestId: randomUUID() }, admin.access)).json).toEqual(asked.json);
    expect(await listed(d.id)).toMatchObject({ doctor: { displayName: 'Asked The Team', phoneLast4: d.last4 }, requestedBy: 'admin', state: 'pending', dueOn: asked.json.dueOn, finishedAt: null });
    // The doctor signs in during the wait: the app shows "Keep your account?", and their own Keep withdraws it.
    const back = await signIn(d.phone);
    expect((await call('GET', '/v1/me', undefined, back.access)).json.deletion).toMatchObject({ dueOn: asked.json.dueOn });
    expect((await call('POST', '/v1/account/deletion/keep', undefined, back.access)).json).toEqual({ kept: true });
    expect([await row(d.id), await listed(d.id)]).toEqual([undefined, undefined]);
    // Asked again, and this time the admin withdraws it.
    expect((await call('POST', `/v1/admin/doctors/${d.id}/deletion`, { requestId: randomUUID() }, admin.access)).status).toBe(200);
    expect((await call('POST', `/v1/admin/doctors/${d.id}/deletion/keep`, undefined, admin.access)).json).toEqual({ kept: true });
    expect((await call('POST', `/v1/admin/doctors/${d.id}/deletion/keep`, undefined, admin.access)).json).toEqual({ kept: true }); // nothing to withdraw is fine
    expect([await row(d.id), await exists(d.id)]).toEqual([undefined, true]);
  });

  it('do not withdraw a request the doctor made in the app: that is theirs alone to keep (PR 74 review, M1)', async () => {
    const d = await doctor(8, 'Asked Herself');
    expect((await call('POST', '/v1/account/deletion', { requestId: randomUUID() }, d.access)).status).toBe(200);
    expect((await call('POST', '/v1/admin/account-deletions/preview', { phone: d.phone }, admin.access)).json.requestedBy).toBe('doctor');
    expect(code(await call('POST', `/v1/admin/doctors/${d.id}/deletion/keep`, undefined, admin.access))).toEqual([409, 'CONFLICT']);
    // An admin's ask on top of it changes nothing: the request that stands is still the doctor's.
    expect((await call('POST', `/v1/admin/doctors/${d.id}/deletion`, { requestId: randomUUID() }, admin.access)).status).toBe(200);
    expect(await row(d.id)).toMatchObject({ state: 'pending', requested_by: 'doctor', admin_id: null });
    // The tool refuses before any card, so there is nothing for the model or the admin to confirm.
    const keep = await tool('keep_doctor_account', { phone: d.phone });
    expect(refused(keep)).toEqual([true, 'MCP_DOCTORS_OWN_REQUEST']);
    expect(keep._meta?.['skillrx/cardKey']).toBeUndefined();
    expect(await row(d.id)).toMatchObject({ state: 'pending', requested_by: 'doctor' });
    // She keeps it herself.
    const back = await signIn(d.phone);
    expect((await call('POST', '/v1/account/deletion/keep', undefined, back.access)).json).toEqual({ kept: true });
    expect(await row(d.id)).toBeUndefined();
  });

  it('list open requests first by their date, then those finished in the last 30 days, latest first (PR 74 review, L3, L4)', async () => {
    const id = (): string => randomUUID();
    const ids = { open: id(), late: id(), recent: id(), older: id(), old: id() };
    const seed = (id: string, state: string, eraseAfter: string, finishedAt: string | null) =>
      sql`insert into identity.erasures (doctor_id, request_id, requested_at, requested_by, due_on, erase_after, state, erasing_since, finished_at)
          values (${id}, ${randomUUID()}, now() - interval '70 days', 'doctor', current_date, now() + ${eraseAfter}::interval, ${state}, ${finishedAt === null ? null : sql`now() + ${finishedAt}::interval - interval '20 minutes'`}, ${finishedAt === null ? null : sql`now() + ${finishedAt}::interval`})`;
    try {
      await seed(ids.old, 'finished', '-41 days', '-40 days');
      await seed(ids.older, 'finished', '-11 days', '-10 days');
      await seed(ids.recent, 'finished', '-40 days', '-5 days'); // finished later than `older`, though its date was earlier
      await seed(ids.open, 'pending', '3 days', null);
      await seed(ids.late, 'pending', '-11 minutes', null); // nobody's account, due and never started
      const all = (await call('GET', '/v1/admin/account-deletions', undefined, admin.access)).json;
      const mine = (all.erasures as Json[]).filter((e) => Object.values(ids).includes(e.doctorId as string));
      expect(mine.map((e) => `${Object.entries(ids).find(([, id]) => id === e.doctorId)![0]}:${e.state}`)).toEqual(['late:stuck', 'open:pending', 'recent:finished', 'older:finished']);
      expect(all.more).toBe(false);
      const states = (all.erasures as Json[]).map((e) => e.state === 'finished');
      expect(states).toEqual([...states].sort((a, b) => Number(a) - Number(b))); // no finished row before an open one
    } finally {
      await sql`delete from identity.erasures where doctor_id in ${sql(Object.values(ids))}`;
    }
  });

  it('refuse an admin’s account, an id that is nobody’s and a body that is not the ask', async () => {
    expect(code(await call('POST', `/v1/admin/doctors/${admin.id}/deletion`, { requestId: randomUUID() }, admin.access))).toEqual([409, 'ACCOUNT_HAS_DUTIES']);
    expect(await row(admin.id)).toBeUndefined();
    const nobody = randomUUID();
    expect(code(await call('POST', `/v1/admin/doctors/${nobody}/deletion`, { requestId: randomUUID() }, admin.access))).toEqual([404, 'NOT_FOUND']);
    expect(code(await call('POST', `/v1/admin/doctors/${nobody}/deletion/keep`, undefined, admin.access))).toEqual([404, 'NOT_FOUND']);
    expect(code(await call('POST', '/v1/admin/doctors/not-an-id/deletion', { requestId: randomUUID() }, admin.access))).toEqual([404, 'NOT_FOUND']);
    expect(code(await call('POST', `/v1/admin/doctors/${admin.id}/deletion`, {}, admin.access))).toEqual([400, 'VALIDATION_FAILED']);
  });

  it('list a held request, then the deletion and its end, without the doctor once they are gone', async () => {
    const d = await doctor(1, 'Promoted Later');
    expect((await call('POST', '/v1/account/deletion', { requestId: randomUUID() }, d.access)).status).toBe(200);
    expect(await listed(d.id, promoting)).toMatchObject({ state: 'pending', requestedBy: 'doctor' }); // not due yet: only waiting
    await tick(later(), promoting);
    expect([(await row(d.id))!.state, await exists(d.id)]).toEqual(['pending', true]);
    // "Held" is said for a request whose date has come; the list is read at the real time, so the date is brought back.
    await sql`update identity.erasures set erase_after = now() - interval '1 minute' where doctor_id = ${d.id}`;
    expect(await listed(d.id, promoting)).toMatchObject({ state: 'held', doctor: { displayName: 'Promoted Later' } });
    expect(await listed(d.id)).toMatchObject({ state: 'pending' }); // where the number holds no role it simply goes on the next tick
    await tick(later(1));
    expect(await listed(d.id)).toMatchObject({ state: 'erasing', doctor: null, finishedAt: null });
    await tick(later(25));
    const done = await listed(d.id);
    expect(done).toMatchObject({ state: 'finished', doctor: null, requestedBy: 'doctor' });
    expect(Date.parse(done!.finishedAt)).toBeGreaterThan(Date.now() - MIN);
    // An account that is gone: asking again answers the request on record, and there is nothing to keep.
    expect(code(await call('POST', `/v1/admin/doctors/${d.id}/deletion/keep`, undefined, admin.access))).toEqual([410, 'ACCOUNT_DELETED']);
  });
});

describe('the connector’s tools', () => {
  it('are listed for an admin; with writes off only the list is', async () => {
    const names = async (on: NestFastifyApplication) => {
      const res = await inject(on, { method: 'POST', url: '/mcp', payload: { jsonrpc: '2.0', id: rpcId++, method: 'tools/list', params: {} }, headers: { authorization: `Bearer ${token}`, accept: 'application/json, text/event-stream', 'content-type': 'application/json', 'mcp-protocol-version': '2025-06-18' } });
      return (res.json().result.tools as Json[]).filter((t) => /account/.test(t.name as string)).map((t) => `${t.name}${/only PREVIEWS/.test(t.description as string) ? ' (preview)' : ''}`).sort();
    };
    expect(await names(app)).toEqual(['delete_doctor_account (preview)', 'keep_doctor_account (preview)', 'list_account_deletions']);
    const readOnly = await buildTestApp({ ...base, ADMIN_PHONES: [ADMIN], ADMIN_MCP_WRITES_ENABLED: false });
    try {
      expect(await names(readOnly)).toEqual(['list_account_deletions']);
      expect((await tool('delete_doctor_account', { phone: ADMIN }, readOnly)).isError).toBe(true);
    } finally {
      await readOnly.close();
    }
  });

  it('delete_doctor_account previews, changes nothing until the admin confirms on the card, then records the ask as theirs', async () => {
    const d = await doctor(5, 'Wants Out');
    const national = d.phone.slice(3);
    const preview = await tool('delete_doctor_account', { phone: `${national.slice(0, 5)} ${national.slice(5)}` });
    const view = preview.structuredContent.view as Json;
    expect([view.kind, view.tier, view.needsCode, view.title]).toEqual(['confirm', 'live', false, `Delete the account of Wants Out (number ending ${d.last4})`]);
    expect(view.tierLabel).toBe('The doctor is signed out now · deleted on the date');
    // Nothing the model reads speaks of learners or notes: this card is about one doctor's account.
    expect(JSON.stringify(preview.content)).not.toMatch(/[Ll]earners/);
    expect([fact(preview, 'Signed out everywhere'), fact(preview, 'Plan'), fact(preview, 'Account id')]).toEqual(['At once', 'None', d.id]);
    expect(fact(preview, 'Deleted')).toMatch(/^On \d{1,2} \w{3} \d{4} \(30 days\)$/);
    expect(view.notes).toContain('Only do this when the doctor asked for it from this number.');
    // What the model sees never holds the whole number.
    expect(JSON.stringify(preview.content) + JSON.stringify(preview.structuredContent)).not.toContain(national);
    expect(await row(d.id)).toBeUndefined();
    // The model's own confirm is refused: only the card's button (or its code) confirms a deletion.
    const modelOnly = await confirm(preview);
    expect(refused(modelOnly)).toEqual([true, 'MCP_CONFIRM_ON_CARD']);
    expect(JSON.stringify(modelOnly.content)).not.toMatch(/[Ll]earners/);
    expect(await row(d.id)).toBeUndefined();
    const done = await confirm(preview, cardButton(preview));
    expect(done.structuredContent.view.title).toBe('Done');
    expect(await row(d.id)).toMatchObject({ state: 'pending', requested_by: 'admin', admin_id: admin.id });
    expect(code(await call('POST', '/v1/auth/refresh', { refreshToken: d.refresh }, ''))).toEqual([401, 'UNAUTHENTICATED']);
    // A replay of the same confirm writes nothing more.
    expect(JSON.stringify((await confirm(preview, cardButton(preview))).content)).toMatch(/already applied/);

    const list = await tool('list_account_deletions');
    const mine = (list.structuredContent.view.table.rows as string[][]).find((r) => r[0] === `Wants Out (number ending ${d.last4})`);
    expect(mine?.[1]).toMatch(/\(by an admin\)$/);
    expect(mine?.[3]).toBe('Waiting for its date');
    expect(list.structuredContent.view.subtitle).toBe('An account is deleted 30 days after the request');

    // A second ask is refused before any card; the request is withdrawn with a plain confirm; then there is nothing to withdraw.
    expect(refused(await tool('delete_doctor_account', { phone: d.phone }))).toEqual([true, 'MCP_ALREADY_ASKED']);
    const keep = await tool('keep_doctor_account', { phone: d.phone });
    expect([keep.structuredContent.view.tier, keep.structuredContent.view.tierLabel, keep.structuredContent.view.title]).toEqual(['live', 'The deletion is called off', `Keep the account of Wants Out (number ending ${d.last4})`]);
    expect(fact(keep, 'Asked by')).toBe('An admin, for the doctor');
    // Like the deletion, only the admin confirms it, on the card.
    expect(refused(await confirm(keep))).toEqual([true, 'MCP_CONFIRM_ON_CARD']);
    expect(await row(d.id)).toMatchObject({ state: 'pending' });
    expect((await confirm(keep, cardButton(keep))).structuredContent.view.title).toBe('Done');
    expect([await row(d.id), await exists(d.id)]).toEqual([undefined, true]);
    expect(refused(await tool('keep_doctor_account', { phone: d.phone }))).toEqual([true, 'MCP_NOT_ASKED']);
  });

  it('refuse a number nobody has, a number that is not one, and an admin’s account', async () => {
    expect(refused(await tool('delete_doctor_account', { phone: NOBODY }))).toEqual([true, 'MCP_NO_ACCOUNT']);
    expect(refused(await tool('keep_doctor_account', { phone: '12345 67890' }))).toEqual([true, 'MCP_BAD_PHONE']);
    const own = await tool('delete_doctor_account', { phone: ADMIN });
    expect(refused(own)).toEqual([true, 'MCP_ADMIN_ACCOUNT']);
    expect(own._meta?.['skillrx/cardKey']).toBeUndefined();
  });

  it('a deletion started from the card is carried out on its date, and nothing of the doctor stays in the connector’s tables', async () => {
    const d = await doctor(6, `Leaves Nothing${run}`);
    const preview = await tool('delete_doctor_account', { phone: d.phone });
    expect((await confirm(preview, cardButton(preview))).structuredContent.view.title).toBe('Done');
    expect((await sql`select count(*)::int as n from ops.mcp_confirmations where steps::text like ${`%${d.id}%`}`)[0]!.n).toBe(1);
    await tick(later(2));
    expect([(await row(d.id))!.state, await exists(d.id)]).toEqual(['erasing', false]);
    for (const needle of [d.id, d.phone, d.phone.slice(3), `Leaves Nothing${run}`])
      for (const t of ['ops.mcp_confirmations', 'ops.mcp_tool_calls', 'ops.mcp_grants', 'ops.mcp_authorizations'])
        expect((await sql`select 1 from ${sql(t)} x where x::text like ${`%${needle}%`} limit 1`).length, `${t} holds ${needle}`).toBe(0);
    // The call log kept that it happened, by the admin, with its arguments only as a keyed hash.
    const calls = await sql`select tool, phase, outcome, args_hash from ops.mcp_tool_calls where doctor_id = ${admin.id} and tool = 'delete_doctor_account'`;
    expect(calls.length).toBeGreaterThan(0);
    const unkeyed = createHash('sha256').update(JSON.stringify({ phone: d.phone })).digest('hex');
    expect(calls.every((c) => /^[0-9a-f]{64}$/.test(c.args_hash as string) && c.args_hash !== unkeyed)).toBe(true);
  });

  it('where the server deletes at once, the card asks for its code and the account is gone with the confirm', async () => {
    const d = await doctor(7, 'Gone At Once');
    const preview = await tool('delete_doctor_account', { phone: d.phone }, instant);
    const view = preview.structuredContent.view as Json;
    expect([view.tier, view.needsCode, view.undo, fact(preview, 'Deleted')]).toEqual(['irreversible', true, null, 'At once']);
    expect(view.notes).toContain('This cannot be undone.');
    expect(refused(await confirm(preview, cardButton(preview), instant))[0]).toBe(true); // the button is not enough here
    expect(await exists(d.id)).toBe(true);
    const again = await tool('delete_doctor_account', { phone: d.phone }, instant);
    const done = await confirm(again, { typedCode: again._meta['skillrx/typedCode'] }, instant);
    expect(done.isError ?? false, JSON.stringify(done.content)).toBe(false);
    expect(done.structuredContent.view.title).toBe('Done');
    expect([(await row(d.id))!.state, (await row(d.id))!.requested_by, await exists(d.id)]).toEqual(['erasing', 'admin', false]);
    expect(view.tierLabel).toBe('Cannot be undone · the account is deleted now');
    // The confirm that deleted the account stays on record without the doctor, so the same confirm sent again (a
    // retry by the app, the button pressed twice) says it was done, and not "not found" (PR 74 review, L2).
    const replay = await confirm(again, { typedCode: again._meta['skillrx/typedCode'] }, instant);
    expect([replay.isError ?? false, JSON.stringify(replay.content)]).toEqual([false, expect.stringMatching(/already applied/)]);
    for (const needle of [d.id, d.phone.slice(3), 'Gone At Once'])
      expect((await sql`select 1 from ops.mcp_confirmations x where x::text like ${`%${needle}%`} limit 1`).length, `a confirmation holds ${needle}`).toBe(0);
    expect((await tool('list_account_deletions', {}, instant)).structuredContent.view.subtitle).toBe('An account is deleted as soon as it is requested');
    expect(refused(await tool('keep_doctor_account', { phone: d.phone }, instant))).toEqual([true, 'MCP_NO_ACCOUNT']);
  });
});
