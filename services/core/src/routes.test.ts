import { routes } from '@skillrx/contracts';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { buildTestApp } from './test-app';

let app: NestFastifyApplication;
beforeAll(async () => { app = await buildTestApp({ DATABASE_URL: 'postgres://unused/x' }); });
afterAll(async () => { await app.close(); });

describe('contract routes', () => {
  const all = Object.entries(routes).flatMap(([ctx, g]) => Object.entries(g).map(([n, r]) => [`${ctx}.${n}`, r] as const));
  it.each(all)('%s is served with its declared method and path', (_name, r) => {
    expect(app.getHttpAdapter().getInstance().hasRoute({ method: r.method, url: r.path })).toBe(true);
  });
});

describe('body limits', () => {
  const big = JSON.stringify({ pad: 'x'.repeat(1536 * 1024) }); // 1.5 MiB
  const send = (method: 'POST' | 'PUT', url: string, payload: string) =>
    app.getHttpAdapter().getInstance().inject({ method, url, payload, headers: { 'content-type': 'application/json' } });

  it('the routes that take a whole topic document accept up to 2 MiB; every other route keeps 1 MiB', async () => {
    // Past the size check, the admin guard answers (no token): the body was accepted.
    expect((await send('POST', '/v1/admin/content/validate', big)).statusCode).toBe(401);
    expect((await send('POST', '/v1/admin/content/import', big)).statusCode).toBe(401);
    expect((await send('PUT', '/v1/admin/content/topics/t/draft', big)).statusCode).toBe(401);
    expect((await send('POST', '/v1/admin/content/topics/t/publish', big)).statusCode).toBe(413);
    expect((await send('POST', '/v1/admin/content/validate', JSON.stringify({ pad: 'x'.repeat(2100 * 1024) }))).statusCode).toBe(413);
  });
});
