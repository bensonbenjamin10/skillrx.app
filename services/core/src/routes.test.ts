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
