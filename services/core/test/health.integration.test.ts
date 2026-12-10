import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { runMigrations } from '@skillrx/db';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
// Fail the file before anything can connect: without a URL, postgres.js would fall back to PG* env vars or localhost.
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');
let app: NestFastifyApplication | undefined;

beforeAll(async () => {
  await runMigrations(url);
  app = await buildTestApp({ DATABASE_URL: url });
});
afterAll(async () => { await app?.close(); });

describe('health against a real database', () => {
  it('reports the database up through the real repository', async () => {
    const res = await app!.getHttpAdapter().getInstance().inject({ method: 'GET', url: '/v1/health' });
    expect(res.json()).toMatchObject({ status: 'ok', database: 'up' });
  });
  it('reports degraded, quickly, when the database is unreachable', async () => {
    const dead = await buildTestApp({ DATABASE_URL: 'postgres://nobody:x@127.0.0.1:1/none' });
    try {
      const started = Date.now();
      const res = await dead.getHttpAdapter().getInstance().inject({ method: 'GET', url: '/v1/health' });
      expect(res.json()).toMatchObject({ status: 'degraded', database: 'down' });
      expect(Date.now() - started).toBeLessThan(3000);
    } finally {
      await dead.close();
    }
  });
});
