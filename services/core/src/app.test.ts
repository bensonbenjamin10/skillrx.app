import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { ApiError, HealthResponse, TRACE_HEADER } from '@skillrx/contracts';
import { afterEach, describe, expect, it } from 'vitest';
import { DATABASE_PROBE } from './modules/ops/repository/database-probe';
import { buildTestApp } from './test-app';

let app: NestFastifyApplication | undefined;
afterEach(async () => { await app?.close(); app = undefined; });

const withProbe = async (up: boolean) => {
  app = await buildTestApp({ DATABASE_URL: 'postgres://unused/x', RAILWAY_GIT_COMMIT_SHA: 'abcdef123' }, [
    { token: DATABASE_PROBE, value: { ping: async () => up } },
  ]);
  return app.getHttpAdapter().getInstance();
};

describe('GET /v1/health', () => {
  it('is ok when the database answers, and matches its contract', async () => {
    const res = await (await withProbe(true)).inject({ method: 'GET', url: '/v1/health' });
    expect(res.statusCode).toBe(200);
    expect(HealthResponse.parse(res.json())).toEqual({ status: 'ok', database: 'up', version: 'abcdef1' });
  });
  it('is degraded, not failed, when the database is down', async () => {
    const res = await (await withProbe(false)).inject({ method: 'GET', url: '/v1/health' });
    expect(res.json()).toMatchObject({ status: 'degraded', database: 'down' });
  });
});

describe('trace ids and typed errors', () => {
  it('mints a trace id when the caller sends none', async () => {
    const res = await (await withProbe(true)).inject({ method: 'GET', url: '/v1/health' });
    expect(res.headers[TRACE_HEADER]).toMatch(/^[0-9a-f-]{36}$/);
  });
  it('keeps a well-formed caller trace id and rejects a malformed one', async () => {
    const f = await withProbe(true);
    const kept = await f.inject({ method: 'GET', url: '/v1/health', headers: { [TRACE_HEADER]: 'client-trace-1234' } });
    expect(kept.headers[TRACE_HEADER]).toBe('client-trace-1234');
    const bad = await f.inject({ method: 'GET', url: '/v1/health', headers: { [TRACE_HEADER]: 'x;drop' } });
    expect(bad.headers[TRACE_HEADER]).not.toBe('x;drop');
  });
  it('answers an unknown route with a typed NOT_FOUND carrying the same trace id', async () => {
    const res = await (await withProbe(true)).inject({ method: 'GET', url: '/v1/nope' });
    expect(res.statusCode).toBe(404);
    const body = ApiError.parse(res.json());
    expect(body.error.code).toBe('NOT_FOUND');
    expect(body.error.traceId).toBe(res.headers[TRACE_HEADER]);
  });
});


describe('CORS', () => {
  it('lets an allowed web origin send every method the contracts declare (PUT and PATCH included)', async () => {
    app = await buildTestApp({ DATABASE_URL: 'postgres://unused/x', CORS_ORIGINS: 'http://localhost:8082' });
    for (const method of ['PUT', 'PATCH']) {
      const res = await app.getHttpAdapter().getInstance().inject({
        method: 'OPTIONS',
        url: '/v1/path/profile',
        headers: { origin: 'http://localhost:8082', 'access-control-request-method': method },
      });
      expect(res.headers['access-control-allow-methods']).toContain(method);
    }
  });
});
