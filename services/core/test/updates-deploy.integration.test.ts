import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { addDays, indiaToday } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, expect, it } from 'vitest';
import { AI, type AiPort } from '../src/modules/ai';
import { NEWS_FEEDS, ORIGINALS, UpdatesEngineService } from '../src/modules/updates';
import { FINDS, type Finds } from '../src/modules/updates/repository/finds';
import { buildTestApp } from '../src/test-app';

// A deploy in the middle of the engine's morning: the next server goes on with the day (ADR-0038 §3). Real Postgres (CLAUDE.md §5).
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

const day = addDays(indiaToday(new Date()), 1);
const morning = new Date(`${day}T06:00:00+05:30`);
const ai: AiPort = { embed: async () => ({ ok: false, code: 'AI_NOT_CONFIGURED' }), generate: async () => ({ ok: false, code: 'AI_UNAVAILABLE' }) };
let sql: postgres.Sql;
const apps: NestFastifyApplication[] = [];

/** A server whose sources answer when `gate` opens. */
const server = async (gate: Promise<void>, onRead: () => void) => {
  const app = await buildTestApp({ DATABASE_URL: url, UPDATES_ENGINE_ENABLED: true, UPDATES_SPECIALTIES: ['general-medicine', 'general-surgery'] }, [
    { token: AI, value: ai },
    { token: ORIGINALS, value: { read: async () => null } },
    { token: NEWS_FEEDS, value: { latest: async () => (onRead(), await gate, { items: [], silent: [] }) } },
  ]);
  apps.push(app);
  return app.get(UpdatesEngineService);
};
const days = () => sql`select specialty_id, state from updates.engine_days where day = ${day} order by specialty_id`;

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
  await sql`delete from updates.finds`;
  await sql`delete from updates.engine_days`;
});
afterAll(async () => {
  for (const app of apps) await app.close();
  await sql?.end();
});

it('a server cut off mid-run leaves its day to the next one once it has been silent five minutes, and says no more', async () => {
  let open = () => {};
  let reading = () => {};
  const gate = new Promise<void>((r) => (open = r));
  const started = new Promise<void>((r) => (reading = r));
  const old = await server(gate, () => reading());
  const next = await server(Promise.resolve(), () => undefined);
  const minutes = (n: number) => new Date(morning.getTime() + n * 60_000);

  const run = old.tick(morning);
  await started;
  await next.tick(minutes(4));
  expect(await days()).toMatchObject([{ specialty_id: 'general-medicine', state: 'running' }, { specialty_id: 'general-surgery', state: 'done' }]);
  await next.tick(minutes(6));
  expect(await days()).toMatchObject([{ specialty_id: 'general-medicine', state: 'done' }, { specialty_id: 'general-surgery', state: 'done' }]);

  open();
  await run;
  expect(await days()).toMatchObject([{ specialty_id: 'general-medicine', state: 'done' }, { specialty_id: 'general-surgery', state: 'done' }]);
});

it('a document whose writing was cut off is offered again more often than one that failed', async () => {
  const put = (url: string, state: string, tries: number) =>
    sql`insert into updates.finds (specialty_id, source_name, url, title, snippet, published_on, india, state, tries, found_at) values ('general-medicine', 'WHO', ${url}, 'A', '', ${day}, false, ${state}, ${tries}, now())`;
  await Promise.all([put('https://e.org/failed', 'failed', 3), put('https://e.org/cut', 'chosen', 3), put('https://e.org/crash', 'chosen', 8)]);
  const offered = await apps[0]!.get<Finds>(FINDS).undecided('general-medicine', day, 10);
  expect(offered.map((f) => f.url)).toEqual(['https://e.org/cut']);
});
