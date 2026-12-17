import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

// Fresh numbers per run, so reruns against the same database start clean.
const tail = String(Date.now()).slice(-7);
const REVIEWER = `+91940${tail}`;
const DOCTOR = `+91980${tail}`;
const REVIEW_CODE = '271828';
let app: NestFastifyApplication;
let sql: postgres.Sql;

const call = async (path: string, body: unknown) => {
  const res = await app.getHttpAdapter().getInstance().inject({ method: 'POST', url: path, payload: body as object });
  return { status: res.statusCode, json: res.json() as { error?: { code: string }; doctor?: { isNew: boolean }; accessToken?: string } };
};
const verify = (phone: string, code: string) => call('/v1/auth/verify', { phone, code, termsVersion: TERMS_VERSION });

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
  await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
  app = await buildTestApp({ DATABASE_URL: url, REVIEW_SIGN_IN_PHONE: REVIEWER, REVIEW_SIGN_IN_CODE: REVIEW_CODE });
});
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('a store reviewer signs in with the review number and its fixed code', () => {
  it('needs a code asked for first, as any doctor does', async () => {
    expect((await verify(REVIEWER, REVIEW_CODE)).json.error?.code).toBe('CODE_EXPIRED');
  });

  it('asks for a code, types a wrong one, then the review code, and is signed in', async () => {
    expect((await call('/v1/auth/start', { phone: REVIEWER })).status).toBe(200);
    expect((await verify(REVIEWER, '000000')).json.error?.code).toBe('CODE_INVALID');
    const r = await verify(REVIEWER, REVIEW_CODE);
    expect(r.status).toBe(200);
    expect(r.json.doctor?.isNew).toBe(true);
    expect(r.json.accessToken).toBeTruthy();
  });

  it('the review code does nothing for any other number', async () => {
    expect((await call('/v1/auth/start', { phone: DOCTOR })).status).toBe(200);
    expect((await verify(DOCTOR, REVIEW_CODE)).json.error?.code).toBe('CODE_INVALID');
  });

  it('wrong tries still lock the review number', async () => {
    await call('/v1/auth/start', { phone: REVIEWER });
    let last = '';
    for (let i = 0; i < 8 && last !== 'RATE_LIMITED'; i++) last = (await verify(REVIEWER, '135790')).json.error?.code ?? '';
    expect(last).toBe('RATE_LIMITED');
    expect((await verify(REVIEWER, REVIEW_CODE)).json.error?.code).toBe('RATE_LIMITED');
  });
});
