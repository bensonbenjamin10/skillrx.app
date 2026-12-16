import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Env } from '../src/config/env';
import type { StoreEvent } from '../src/modules/billing/domain/subscription';
import { ENTITLEMENTS, type Entitlements } from '../src/modules/billing/repository/entitlements';
import { DOCTOR_ERASERS, type DoctorEraser } from '../src/platform/erasure';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

/**
 * An admin gives an account a plan (R1-185; Benson asked 16 Dec 2026 to be premium on staging, which has no gateway):
 * the connector's grant_plan, confirmed on the card, makes the account premium as the app reads it (entitlement, Your
 * plan, meter); revoke_grant takes it back to free. Off on a server where grants are off; no account is ever created.
 */
type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

const CODE = '000000'; // the local dev sender's code (APP_ENV=local)
const run = String(Date.now()).slice(-8);
const phone = (n: number) => (n < 10 ? `+9170${n}${run.slice(1)}` : `+9198${n - 10}${run.slice(1)}`);
const ADMIN = phone(0);
const NOBODY = `+9170${9}${run.slice(1)}`; // never signs in
const CLAUDE = 'https://claude.ai/api/mcp/auth_callback';
const DAY = 86_400_000;

const base = { DATABASE_URL: url, ADMIN_PHONES: [ADMIN], ADMIN_MCP_ENABLED: true, ADMIN_MCP_WRITES_ENABLED: true } satisfies Partial<Env> & Pick<Env, 'DATABASE_URL'>;
let app: NestFastifyApplication;
let off: NestFastifyApplication; // the same database, with grants switched off (as production is by default)
let sql: postgres.Sql;
let admin = { access: '', id: '' };
let token = '';

type InjectOpts = { method: string; url: string; payload?: unknown; headers?: Record<string, string> };
const inject = (on: NestFastifyApplication, opts: InjectOpts) => on.getHttpAdapter().getInstance().inject(opts as never);
const call = async (method: 'GET' | 'POST' | 'PATCH', path: string, body: unknown, jwt: string, on = app) => {
  const res = await inject(on, { method, url: path, payload: body, headers: jwt ? { authorization: `Bearer ${jwt}` } : {} });
  return { status: res.statusCode as number, json: (res.body ? res.json() : null) as Json };
};
const code = (r: { status: number; json: Json }) => [r.status, r.json.error?.code];
const signIn = async (p: string) => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  const s = (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json;
  return { access: s.accessToken as string, id: s.doctor.id as string };
};
const doctor = async (n: number, name: string) => {
  const d = await signIn(phone(n));
  expect((await call('PATCH', '/v1/me', { displayName: name }, d.access)).status).toBe(200);
  return { ...d, phone: phone(n), national: phone(n).slice(3), last4: phone(n).slice(-4) };
};
/** What the app reads: the entitlement, Me's "Your plan", and the meter's state. */
const seen = async (access: string) => {
  const e = (await call('GET', '/v1/billing/entitlement', undefined, access)).json;
  const m = (await call('GET', '/v1/meter', undefined, access)).json;
  return { active: e.entitlement.active, plan: e.entitlement.plan, source: e.entitlement.source, yourPlan: e.yourPlan?.source ?? null, meter: m.meter.state };
};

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
const fact = (r: Json, label: string) => (r.structuredContent.view.facts as Json[]).find((f) => f.label === label);

async function connect(on: NestFastifyApplication): Promise<string> {
  const clientId = (await inject(on, { method: 'POST', url: '/oauth/register', payload: { client_name: 'Claude', redirect_uris: [CLAUDE] } })).json().client_id as string;
  const verifier = randomBytes(32).toString('base64url');
  const q = new URLSearchParams({ response_type: 'code', client_id: clientId, redirect_uri: CLAUDE, code_challenge: createHash('sha256').update(verifier).digest('base64url'), code_challenge_method: 'S256', state: 'st-1' });
  const auth = await inject(on, { method: 'GET', url: `/oauth/authorize?${q}`, headers: { 'user-agent': 'Mozilla/5.0 Chrome/131.0 Safari/537.36' } });
  const requestId = new URL(auth.headers.location as string).searchParams.get('request')!;
  const allow = await call('POST', '/v1/ops/mcp/authorize', { requestId, decision: 'allow' }, admin.access, on);
  const body = { grant_type: 'authorization_code', code: new URL(allow.json.redirectTo as string).searchParams.get('code')!, redirect_uri: CLAUDE, client_id: clientId, code_verifier: verifier };
  const tok = await inject(on, { method: 'POST', url: '/oauth/token', payload: new URLSearchParams(body).toString(), headers: { 'content-type': 'application/x-www-form-urlencoded' } });
  expect(tok.statusCode).toBe(200);
  return tok.json().access_token as string;
}

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp(base);
  off = await buildTestApp({ ...base, ADMIN_GRANTS_ENABLED: false });
  admin = await signIn(ADMIN);
  token = await connect(app);
});
afterAll(async () => {
  for (const a of [app, off]) await a?.close();
  await sql?.end();
});

describe('the admin routes', () => {
  it('are an admin’s only', async () => {
    const d = await doctor(1, 'Not An Admin');
    for (const [path, body] of [
      ['/v1/admin/plan-grants/preview', { phone: ADMIN }],
      [`/v1/admin/doctors/${d.id}/plan-grants`, { grantId: randomUUID(), plan: 'yearly', endsAt: new Date(Date.now() + DAY).toISOString(), reason: 'myself' }],
      [`/v1/admin/doctors/${d.id}/plan-grants/revoke`, { reason: 'myself' }],
    ] as const) {
      expect(code(await call('POST', path, body, d.access)), path).toEqual([403, 'FORBIDDEN']);
      expect((await call('POST', path, body, '')).status, path).toBe(401);
    }
    expect(await seen(d.access)).toMatchObject({ active: false });
  });

  it('find the account by its number however it is typed; no account is ever created for one that has none', async () => {
    const d = await doctor(2, 'Typed Number');
    for (const typed of [d.phone, d.national, `+91 ${d.national.slice(0, 5)} ${d.national.slice(5)}`]) {
      const r = await call('POST', '/v1/admin/plan-grants/preview', { phone: typed }, admin.access);
      expect([r.status, r.json.doctorId, r.json.displayName, r.json.phoneLast4, r.json.grantsEnabled], typed).toEqual([200, d.id, 'Typed Number', d.last4, true]);
    }
    expect(JSON.stringify((await call('POST', '/v1/admin/plan-grants/preview', { phone: d.phone }, admin.access)).json)).not.toContain(d.national);
    expect(code(await call('POST', '/v1/admin/plan-grants/preview', { phone: NOBODY }, admin.access))).toEqual([404, 'NOT_FOUND']);
    expect(code(await call('POST', '/v1/admin/plan-grants/preview', { phone: '12345 67890' }, admin.access))).toEqual([400, 'VALIDATION_FAILED']);
    expect(await sql`select 1 from identity.doctors where phone_e164 = ${NOBODY}`).toHaveLength(0);
    expect(refused(await tool('grant_plan', { phone: NOBODY, plan: 'yearly', reason: 'testing premium' }))).toEqual([true, 'MCP_NO_ACCOUNT']);
  });
});

describe('grant_plan and revoke_grant, through the connector', () => {
  it('are listed for an admin as previews; with writes off only the read is', async () => {
    const names = async (on: NestFastifyApplication, bearer: string) => {
      const res = await inject(on, { method: 'POST', url: '/mcp', payload: { jsonrpc: '2.0', id: rpcId++, method: 'tools/list', params: {} }, headers: { authorization: `Bearer ${bearer}`, accept: 'application/json, text/event-stream', 'content-type': 'application/json', 'mcp-protocol-version': '2025-06-18' } });
      return (res.json().result.tools as Json[]).map((t) => t.name as string).filter((n) => /plan$|grant/.test(n)).sort();
    };
    expect(await names(app, token)).toEqual(['grant_plan', 'revoke_grant', 'show_doctor_plan']);
    const readOnly = await buildTestApp({ ...base, ADMIN_MCP_WRITES_ENABLED: false });
    try {
      expect(await names(readOnly, token)).toEqual(['show_doctor_plan']);
    } finally {
      await readOnly.close();
    }
  });

  it('make an account premium as the app reads it, recorded with the admin and the reason, then back to free', async () => {
    const d = await doctor(3, 'Benson Staging');
    expect(await seen(d.access)).toEqual({ active: false, plan: null, source: null, yourPlan: null, meter: 'free' });

    const preview = await tool('grant_plan', { phone: d.national, plan: 'yearly', reason: 'Benson testing premium on staging' });
    expect(preview.isError).toBeFalsy();
    expect(preview.structuredContent.view.tier).toBe('live');
    expect(fact(preview, 'Plan')).toMatchObject({ value: 'Yearly (granted)', before: 'Free' });
    expect(fact(preview, 'Account')?.value).toBe(`Benson Staging (number ending ${d.last4})`);
    // Live: the model alone cannot confirm it.
    expect(refused(await confirm(preview))).toEqual([true, 'MCP_CONFIRM_ON_CARD']);
    expect(await seen(d.access)).toMatchObject({ active: false });
    const done = await confirm(preview, cardButton(preview));
    expect(done.structuredContent.view.title).toBe('Done');
    // What the model sees never holds the whole number.
    expect(JSON.stringify(preview.content) + JSON.stringify(preview.structuredContent)).not.toContain(d.national);

    expect(await seen(d.access)).toEqual({ active: true, plan: 'yearly', source: 'grant', yourPlan: 'grant', meter: 'unlimited' });
    const [e] = await sql`select id, status, source, external_ref, period_end from billing.entitlements where doctor_id = ${d.id}`;
    expect([e!.status, e!.source]).toEqual(['active', 'grant']);
    expect(Math.abs((e!.period_end as Date).getTime() - (Date.now() + 365 * DAY))).toBeLessThan(2 * DAY);
    const audit = await sql`select action, admin_id, entitlement_id, plan, reason, trace_id from billing.grant_audit where doctor_id = ${d.id}`;
    expect(audit).toHaveLength(1);
    expect(audit[0]).toMatchObject({ action: 'grant', admin_id: admin.id, entitlement_id: e!.id, plan: 'yearly', reason: 'Benson testing premium on staging' });
    expect(audit[0]!.trace_id).not.toBe('untraced');

    // The same grant sent again changes nothing.
    const again = await call('POST', `/v1/admin/doctors/${d.id}/plan-grants`, { grantId: e!.external_ref, plan: 'yearly', endsAt: new Date(Date.now() + DAY).toISOString(), reason: 'again' }, admin.access);
    expect([again.status, again.json.outcome]).toEqual([200, 'already']);
    expect(await sql`select 1 from billing.entitlements where doctor_id = ${d.id}`).toHaveLength(1);

    const show = await tool('show_doctor_plan', { phone: d.phone });
    expect(show.structuredContent.view.badges).toEqual(['Premium']);

    const end = await tool('revoke_grant', { phone: d.phone, reason: 'done testing' });
    expect(fact(end, 'Plan after')?.value).toBe('Free');
    expect((await confirm(end, cardButton(end))).structuredContent.view.title).toBe('Done');
    expect(await seen(d.access)).toEqual({ active: false, plan: null, source: null, yourPlan: null, meter: 'free' });
    expect((await sql`select status from billing.entitlements where id = ${e!.id}`)[0]!.status).toBe('expired');
    expect((await sql`select action, reason from billing.grant_audit where doctor_id = ${d.id} order by at`).map((r) => [r.action, r.reason])).toEqual([
      ['grant', 'Benson testing premium on staging'],
      ['revoke', 'done testing'],
    ]);
    expect(refused(await tool('revoke_grant', { phone: d.phone, reason: 'done testing' }))).toEqual([true, 'MCP_NO_GRANT']);
  });

  it('a web purchase during a grant queues after it, and moves up to now when the grant ends', async () => {
    const d = await doctor(4, 'Bought Meanwhile');
    const endsAt = new Date(Date.now() + 10 * DAY).toISOString();
    expect((await call('POST', `/v1/admin/doctors/${d.id}/plan-grants`, { grantId: randomUUID(), plan: 'monthly', endsAt, reason: 'support' }, admin.access)).json.outcome).toBe('granted');
    const store = app.get<Entitlements>(ENTITLEMENTS);
    const orderId = `order_${randomUUID()}`;
    await store.createCheckout({ orderId, doctorId: d.id, plan: 'monthly', amountPaise: 49_900, currency: 'INR', provider: 'dev' });
    expect(await store.grantWeb({ orderId, paymentId: `pay_${randomUUID()}`, period: 'month', now: new Date() })).toBe('granted');
    const web = async () => (await sql`select period_start from billing.entitlements where external_ref = ${orderId}`)[0]!.period_start as Date;
    expect((await web()).toISOString()).toBe(new Date(endsAt).toISOString());
    expect((await call('POST', `/v1/admin/doctors/${d.id}/plan-grants/revoke`, { reason: 'support done' }, admin.access)).json).toMatchObject({ outcome: 'revoked', ended: 1 });
    expect(Math.abs((await web()).getTime() - Date.now())).toBeLessThan(60_000);
    expect(await seen(d.access)).toMatchObject({ active: true, source: 'web', meter: 'unlimited' });
  });

  it('are refused where grants are off, before any card and at the route; ending one still works there', async () => {
    const d = await doctor(5, 'Production Like');
    const offToken = await connect(off);
    const saved = token;
    token = offToken;
    try {
      expect(refused(await tool('grant_plan', { phone: d.phone, plan: 'yearly', reason: 'testing premium' }, off))).toEqual([true, 'MCP_GRANTS_OFF']);
    } finally {
      token = saved;
    }
    const body = { grantId: randomUUID(), plan: 'yearly', endsAt: new Date(Date.now() + DAY).toISOString(), reason: 'testing' };
    expect(code(await call('POST', `/v1/admin/doctors/${d.id}/plan-grants`, body, admin.access, off))).toEqual([403, 'GRANTS_OFF']);
    expect(await seen(d.access)).toMatchObject({ active: false });
    expect((await call('POST', `/v1/admin/doctors/${d.id}/plan-grants`, body, admin.access)).json.outcome).toBe('granted');
    expect((await call('POST', `/v1/admin/doctors/${d.id}/plan-grants/revoke`, { reason: 'cleanup' }, admin.access, off)).json).toMatchObject({ outcome: 'revoked', ended: 1 });
  });

  it('refuse an unknown plan, an end out of range and a reason left out', async () => {
    const d = await doctor(6, 'Edge Cases');
    const at = (days: number) => new Date(Date.now() + days * DAY).toISOString();
    const grant = (b: Json) => call('POST', `/v1/admin/doctors/${d.id}/plan-grants`, { grantId: randomUUID(), plan: 'yearly', endsAt: at(5), reason: 'testing', ...b }, admin.access);
    expect(code(await grant({ plan: 'lifetime' }))).toEqual([404, 'NOT_FOUND']);
    expect(code(await grant({ endsAt: at(-1) }))).toEqual([400, 'VALIDATION_FAILED']);
    expect(code(await grant({ endsAt: at(800) }))).toEqual([400, 'VALIDATION_FAILED']);
    expect(code(await grant({ reason: '' }))).toEqual([400, 'VALIDATION_FAILED']);
    expect(code(await call('POST', `/v1/admin/doctors/${randomUUID()}/plan-grants`, { grantId: randomUUID(), plan: 'yearly', endsAt: at(5), reason: 'testing' }, admin.access))).toEqual([404, 'NOT_FOUND']);
    expect(refused(await tool('grant_plan', { phone: d.phone, plan: 'lifetime', reason: 'testing premium' }))).toEqual([true, 'MCP_UNKNOWN_PLAN']);
    expect(await sql`select 1 from billing.entitlements where doctor_id = ${d.id}`).toHaveLength(0);
  });
});

describe('grants beside other plans, reuse of a grantId, and erasure (PR 217 review, M1, m1, m4)', () => {
  const grantVia = (doctorId: string, b: Json) =>
    call('POST', `/v1/admin/doctors/${doctorId}/plan-grants`, { grantId: randomUUID(), plan: 'yearly', endsAt: new Date(Date.now() + 365 * DAY).toISOString(), reason: 'support', ...b }, admin.access);
  const revokeVia = (doctorId: string) => call('POST', `/v1/admin/doctors/${doctorId}/plan-grants/revoke`, { reason: 'support done' }, admin.access);
  const buyWeb = async (doctorId: string) => {
    const store = app.get<Entitlements>(ENTITLEMENTS);
    const orderId = `order_${randomUUID()}`;
    await store.createCheckout({ orderId, doctorId, plan: 'monthly', amountPaise: 49_900, currency: 'INR', provider: 'dev' });
    expect(await store.grantWeb({ orderId, paymentId: `pay_${randomUUID()}`, period: 'month', now: new Date() })).toBe('granted');
    return orderId;
  };
  const period = async (ref: string) => {
    const [r] = await sql`select status, period_start, period_end from billing.entitlements where external_ref = ${ref}`;
    return { status: r!.status as string, start: (r!.period_start as Date).getTime(), end: (r!.period_end as Date).getTime() };
  };

  it('M1: a web plan bought after a grant that ran beside a paid web plan moves to that paid plan’s end on revoke, not on top of it', async () => {
    const d = await doctor(7, 'Paid Then Granted');
    const w1 = await buyWeb(d.id);
    expect((await grantVia(d.id, {})).json.outcome).toBe('granted');
    const w2 = await buyWeb(d.id);
    const [grant] = await sql`select period_end from billing.entitlements where doctor_id = ${d.id} and source = 'grant'`;
    expect((await period(w2)).start).toBe((grant!.period_end as Date).getTime());
    expect((await revokeVia(d.id)).json).toMatchObject({ outcome: 'revoked', ended: 1 });
    const [a, b] = [await period(w1), await period(w2)];
    expect(b.start).toBe(a.end); // no paid time lost: W2 follows W1
    expect(b.end - b.start).toBeGreaterThan(27 * DAY);
    expect(await seen(d.access)).toMatchObject({ active: true, source: 'web', meter: 'unlimited' });
  });

  it('a grant beside a running store plan: on revoke, a web plan queued after the grant moves to the store plan’s end, and the store plan is untouched', async () => {
    const d = await doctor(8, 'Store Then Granted');
    const repo = app.get<Entitlements>(ENTITLEMENTS);
    const ref = `otx-${randomUUID()}`;
    const now = new Date();
    const storeEnd = new Date(now.getTime() + 10 * DAY);
    const e: StoreEvent = { eventId: randomUUID(), type: 'INITIAL_PURCHASE', kind: 'purchase', doctorId: d.id, productId: 'skillrx_monthly', ref, periodEnd: storeEnd, at: now, sandbox: false, transferredFrom: [], transferredTo: [], store: null, summary: {} };
    expect(await repo.applyStore(e, 'monthly', now, { provider: 'revenuecat', eventId: e.eventId, type: 'test', doctorId: d.id, ref, payload: {} })).toBe('granted');
    const before = await period(ref);
    expect((await grantVia(d.id, { endsAt: new Date(now.getTime() + 30 * DAY).toISOString() })).json.outcome).toBe('granted');
    const w = await buyWeb(d.id);
    expect((await revokeVia(d.id)).json).toMatchObject({ outcome: 'revoked', ended: 1 });
    expect(await period(ref)).toEqual(before);
    expect((await period(w)).start).toBe(storeEnd.getTime());
    expect(await seen(d.access)).toMatchObject({ active: true, source: 'store' });
  });

  it('m1: a grantId used for one account is refused for another account or another plan (409 CONFLICT); a true repeat is `already`', async () => {
    const [a, b] = [await doctor(10, 'First Holder'), await doctor(11, 'Second Asker')];
    const grantId = randomUUID();
    expect((await grantVia(a.id, { grantId })).json.outcome).toBe('granted');
    const other = await grantVia(b.id, { grantId });
    expect(code(other)).toEqual([409, 'CONFLICT']);
    expect(await sql`select 1 from billing.entitlements where doctor_id = ${b.id}`).toHaveLength(0);
    expect(await sql`select 1 from billing.grant_audit where doctor_id = ${b.id}`).toHaveLength(0);
    expect(code(await grantVia(a.id, { grantId, plan: 'monthly' }))).toEqual([409, 'CONFLICT']);
    expect((await grantVia(a.id, { grantId })).json.outcome).toBe('already');
    expect(await sql`select 1 from billing.grant_audit where doctor_id = ${a.id}`).toHaveLength(1);
  });

  it('erasure removes the doctor’s grant_audit rows (with the admin’s reason) and keeps the grant’s entitlement row', async () => {
    const d = await doctor(12, 'Erased Later');
    expect((await grantVia(d.id, { reason: 'a reason that names them' })).json.outcome).toBe('granted');
    expect((await revokeVia(d.id)).json.outcome).toBe('revoked');
    expect(await sql`select reason from billing.grant_audit where doctor_id = ${d.id}`).toHaveLength(2);
    const billing = app.get<DoctorEraser[]>(DOCTOR_ERASERS).find((x) => x.context === 'billing')!;
    expect(await billing.erase(d.id)).toBeGreaterThanOrEqual(2);
    expect(await sql`select 1 from billing.grant_audit where doctor_id = ${d.id}`).toHaveLength(0);
    expect((await sql`select source, status from billing.entitlements where doctor_id = ${d.id}`).map((r) => [r.source, r.status])).toEqual([['grant', 'expired']]);
  });
});
