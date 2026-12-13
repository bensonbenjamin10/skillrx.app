import { randomUUID } from 'node:crypto';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { dateInZone, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { AccountDeletionService } from '../src/modules/identity';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

/**
 * Delete my account, the cases beside the main walk (test/account-deletion.integration.test.ts): an admin, a Keep that
 * races the deletion, two processes ticking at once, a refresh in flight, and a server set to delete at once (R1-43,
 * ADR-0019).
 */
type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back

const CODE = '000000';
const run = String(Date.now()).slice(-8);
const phone = (n: number) => `+919${n < 10 ? 4 : 3}${n % 10}${run.slice(1)}`; // 940… to 949…, then 930…
const DAY = 86_400_000;
const MIN = 60_000;
const ADMIN = phone(0);
const PROMOTED = phone(1);

let app: NestFastifyApplication; // the admin is phone 0
let replica: NestFastifyApplication; // a second process on the same database
let promoting: NestFastifyApplication; // the same database, where phone 1 holds the admin role too
let instant: NestFastifyApplication; // the same database, set to delete at once
let sql: postgres.Sql;

const call = async (method: 'GET' | 'POST', path: string, body: unknown, token: string, on = app) => {
  const res = await on.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: res.json() as Json };
};
const signIn = async (p: string): Promise<{ access: string; id: string }> => {
  await call('POST', '/v1/auth/start', { phone: p }, '');
  const s = (await call('POST', '/v1/auth/verify', { phone: p, code: CODE, termsVersion: TERMS_VERSION }, '')).json;
  return { access: s.accessToken as string, id: s.doctor.id as string };
};
const code = (r: { status: number; json: Json }) => [r.status, r.json.error?.code];
const ask = (token: string, on = app) => call('POST', '/v1/account/deletion', { requestId: randomUUID() }, token, on);
const tick = (now: Date, on = app) => on.get(AccountDeletionService).tick(now);
const stateOf = async (id: string) => (await sql`select state from identity.erasures where doctor_id = ${id}`)[0]?.state as string | undefined;
const exists = async (id: string) => (await sql`select 1 from identity.doctors where id = ${id}`).length === 1;
/** A moment after every request made in this file has fallen due. */
const later = (minutes = 0) => new Date(Date.now() + 32 * DAY + minutes * MIN);
/** Runs `fn` and returns the log lines it wrote that name this doctor and this code. */
const logged = async (doctorId: string, logCode: string, fn: () => Promise<unknown>): Promise<string[]> => {
  const out = vi.spyOn(process.stdout, 'write');
  try {
    await fn();
    return out.mock.calls.map((c) => String(c[0])).filter((l) => l.includes(logCode) && l.includes(doctorId));
  } finally {
    out.mockRestore();
  }
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [ADMIN] });
  replica = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [ADMIN] });
  promoting = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [ADMIN, PROMOTED] });
  instant = await buildTestApp({ DATABASE_URL: url, ADMIN_PHONES: [ADMIN], ACCOUNT_DELETION_WINDOW_DAYS: 0 });
});
afterAll(async () => {
  for (const a of [app, replica, promoting, instant]) await a?.close();
  await sql?.end();
});

describe('an admin account cannot be deleted while it holds the role', () => {
  it('the read says so and the ask is refused; nothing is recorded and nobody is signed out', async () => {
    const admin = await signIn(ADMIN);
    expect((await call('GET', '/v1/account/deletion', undefined, admin.access)).json).toMatchObject({ duties: true, request: null });
    expect(code(await ask(admin.access))).toEqual([409, 'ACCOUNT_HAS_DUTIES']);
    expect(await stateOf(admin.id)).toBeUndefined();
    expect((await sql`select count(*)::int as n from identity.refresh_tokens where doctor_id = ${admin.id}`)[0]!.n).toBeGreaterThan(0);
  });

  it('a doctor made an admin after asking is held on the date, and goes once the role is removed', async () => {
    const d = await signIn(PROMOTED);
    expect((await ask(d.access)).status).toBe(200);
    const held = await logged(d.id, 'ERASURE_HELD_FOR_DUTIES', async () => {
      expect((await tick(later(), promoting)).held).toBeGreaterThanOrEqual(1);
      expect((await tick(later(1), promoting)).held).toBeGreaterThanOrEqual(1);
    });
    expect(held).toHaveLength(1); // said once an hour, not every minute
    expect([await stateOf(d.id), await exists(d.id)]).toEqual(['pending', true]);
    // Where the number holds no role, the same request is carried out.
    await tick(later(2));
    expect([await stateOf(d.id), await exists(d.id)]).toEqual(['erasing', false]);
  });
});

describe('Keep my account against the clock', () => {
  it('a Keep that races the deletion ends kept or deleted, never half', async () => {
    for (let n = 2; n <= 6; n++) {
      const d = await signIn(phone(n));
      expect((await ask(d.access)).status).toBe(200);
      const back = await signIn(phone(n));
      const [kept] = await Promise.all([call('POST', '/v1/account/deletion/keep', undefined, back.access), tick(later())]);
      const state = await stateOf(d.id);
      if (kept.status === 200) expect([kept.json, state, await exists(d.id)]).toEqual([{ kept: true }, undefined, true]);
      else expect([code(kept), state, await exists(d.id)]).toEqual([[410, 'ACCOUNT_DELETED'], 'erasing', false]);
    }
  });

  it('two processes ticking at the same moment carry out a deletion once', async () => {
    const d = await signIn(phone(8));
    expect((await ask(d.access)).status).toBe(200);
    const begun = await logged(d.id, 'ACCOUNT_ERASURE_BEGUN', async () => {
      await Promise.all([tick(later()), tick(later(), replica)]);
    });
    expect(begun).toHaveLength(1);
    expect([await stateOf(d.id), await exists(d.id)]).toEqual(['erasing', false]);
    // The second pass too.
    const erased = await logged(d.id, 'ACCOUNT_ERASED', () => Promise.all([tick(later(25)), tick(later(25), replica)]));
    expect(erased).toHaveLength(1);
    expect(await stateOf(d.id)).toBe('finished');
  });
});

describe('a refresh in flight on another device (PR 73 review, M1)', () => {
  /**
   * Another device is half way through a refresh, as `DrizzleSessions.rotate` does it: its family's lock is held and
   * the old token is spent. `meanwhile` starts while that stands; then the refresh writes its next token and ends.
   */
  const duringRefresh = async <T>(doctorId: string, meanwhile: () => Promise<T>): Promise<T> => {
    const other = postgres(url, { max: 1, onnotice: () => undefined });
    try {
      const [t] = await sql`select id, family_id from identity.refresh_tokens where doctor_id = ${doctorId} and rotated_at is null limit 1`;
      let running: Promise<T> | undefined;
      await other.begin(async (tx) => {
        await tx`select pg_advisory_xact_lock(1003, hashtext(${t!.family_id as string}))`;
        await tx`update identity.refresh_tokens set rotated_at = now() where id = ${t!.id as string}`;
        running = meanwhile();
        await new Promise((r) => setTimeout(r, 300)); // it has reached the lock it must wait for
        await tx`insert into identity.refresh_tokens (doctor_id, family_id, token_hash, expires_at) values (${doctorId}, ${t!.family_id as string}, ${randomUUID()}, now() + interval '30 days')`;
      });
      return await running!;
    } finally {
      await other.end();
    }
  };
  const tokens = async (id: string) => (await sql`select count(*)::int as n from identity.refresh_tokens where doctor_id = ${id}`)[0]!.n as number;

  it('the ask waits for it and then ends that session too: neither gets an error', async () => {
    const d = await signIn(phone(10));
    const asked = await duringRefresh(d.id, () => ask(d.access));
    expect(asked.status).toBe(200);
    expect([await stateOf(d.id), await tokens(d.id)]).toEqual(['pending', 0]);
  });

  it('the deletion on the date waits for it and then goes on in the same tick', async () => {
    const d = await signIn(phone(11));
    expect((await ask(d.access)).status).toBe(200);
    await signIn(phone(11)); // signed in again during the wait: a live token
    const failed = await logged(d.id, 'ERASURE_BEGIN_FAILED', async () => {
      const err = vi.spyOn(process.stderr, 'write');
      try {
        await duringRefresh(d.id, () => tick(later()));
        expect(err.mock.calls.map((c) => String(c[0])).filter((l) => l.includes(d.id))).toEqual([]);
      } finally {
        err.mockRestore();
      }
    });
    expect(failed).toEqual([]);
    expect([await stateOf(d.id), await exists(d.id), await tokens(d.id)]).toEqual(['erasing', false, 0]);
  });
});

describe('a server set to delete at once (ACCOUNT_DELETION_WINDOW_DAYS=0)', () => {
  it('the ask deletes the account in the same call; a retry gets the same answer; the clock finishes it', async () => {
    const d = await signIn(phone(9));
    const read = (await call('GET', '/v1/account/deletion', undefined, d.access, instant)).json;
    const today = dateInZone(new Date(), 'Asia/Kolkata');
    expect(read).toMatchObject({ windowDays: 0, wouldBeDueOn: today, request: null });
    const requestId = randomUUID();
    const first = await call('POST', '/v1/account/deletion', { requestId }, d.access, instant);
    expect([first.status, first.json.dueOn]).toEqual([200, today]);
    expect([await stateOf(d.id), await exists(d.id)]).toEqual(['erasing', false]);
    expect(code(await call('GET', '/v1/me', undefined, d.access, instant))).toEqual([401, 'UNAUTHENTICATED']);
    expect((await call('POST', '/v1/account/deletion', { requestId }, d.access, instant)).json).toEqual(first.json);
    expect(code(await call('GET', '/v1/account/deletion', undefined, d.access, instant))).toEqual([410, 'ACCOUNT_DELETED']);
    expect(code(await call('POST', '/v1/account/deletion/keep', undefined, d.access, instant))).toEqual([410, 'ACCOUNT_DELETED']);
    expect((await signIn(phone(9))).id).not.toBe(d.id);
    await tick(new Date(Date.now() + 21 * MIN), instant);
    expect(await stateOf(d.id)).toBe('finished');
  });
});

describe('a token whose account never asked', () => {
  it('for an id that is no doctor and has no request, every route says the session has ended', async () => {
    const d = await signIn(phone(7));
    await sql`delete from identity.doctors where id = ${d.id}`; // not a deletion: the row is simply not there
    expect(code(await call('GET', '/v1/account/deletion', undefined, d.access))).toEqual([401, 'UNAUTHENTICATED']);
    expect(code(await ask(d.access))).toEqual([401, 'UNAUTHENTICATED']);
    expect(code(await call('POST', '/v1/account/deletion/keep', undefined, d.access))).toEqual([401, 'UNAUTHENTICATED']);
    expect(await stateOf(d.id)).toBeUndefined();
  });
});
