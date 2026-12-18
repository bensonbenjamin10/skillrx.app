import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { ListenManifest, TERMS_VERSION } from '@skillrx/contracts';
import { afterAll, beforeAll, expect } from 'vitest';
import type { Env } from '../src/config/env';
import { OBJECT_STORE, type ObjectStore, VOICES, type Voices } from '../src/modules/content';
import { LISTEN_STORE, type ListenStore } from '../src/modules/content/repository/listen';
import { LISTEN_TICK_MS, ListenRecorder } from '../src/modules/content/service/listen-recorder.service';
import { buildTestApp } from '../src/test-app';

/**
 * The Listen integration suites' shared harness (R1-25 P2a): one app on a real disposable Postgres, an admin, two
 * doctors, a book, and helpers. A test file opens its own connection (only a test may hold a DB client) and calls
 * `listenSuite` with it, which registers the suite's beforeAll and afterAll.
 */

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
export const url = process.env.TEST_DATABASE_URL as string;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

export type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
export const CODE = '000000';
export const run = String(Date.now()).slice(-8);
export const adminPhone = `+9193${run}`;
export const doctorPhone = `+9192${run}`;
export const residentPhone = `+9191${run}`;
export const book = `listen-book-${run}`;
export const slug = `listen-topic-${run}`;
export const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
/**
 * The fixture with a second section ("2 · Writing it", from b-cycle on), so a republish can change one section only. The
 * run is in each heading: recordings are keyed by their words, and an earlier run's notes in this database say the rest.
 */
export const doc = (s = slug, edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  d.topic.slug = s;
  d.topic.book = book;
  const at = d.blocks.findIndex((b: Json) => b.id === 'b-cycle');
  d.blocks.splice(at, 0, {
    type: 'heading',
    id: 'h-writing',
    level: 1,
    text: `2 · Writing it, run ${run}`,
  });
  d.blocks[0].text = `1 · What a fixture is, run ${run}`;
  edit(d);
  return d;
};

export const base = {
  ADMIN_PHONES: [adminPhone],
  DEV_VOICE: true,
} satisfies Partial<Env>;
export let app: NestFastifyApplication;
/** The test file's own connection, as a tagged template (postgres.js). */
type Query = (strings: TemplateStringsArray, ...values: any[]) => PromiseLike<Json[]>; // eslint-disable-line @typescript-eslint/no-explicit-any -- postgres.js takes any parameter
let sql: Query;
export let admin = '';
export let doctor = '';
export let resident = '';
export let recorder: ListenRecorder;
export let store: ListenStore;
export let bucket: ObjectStore;
/** The app's dev voice key (it names the process: a restart records again into the new in-memory bucket). */
export let voiceKey = '';
/** The recorder's clock, ahead of the wall clock so rows queued "now" are always due. */
export let clock = Date.now() + 60_000;
export const tick = (minutes = 1, r = recorder) => r.tick(new Date((clock += minutes * LISTEN_TICK_MS)));
/** Moves the recorder's clock on and gives the new time (for a second recorder's tick). */
export const later = (ms = LISTEN_TICK_MS) => new Date((clock += ms));

export const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: unknown, token = admin, on = app) => {
  const res = await on
    .getHttpAdapter()
    .getInstance()
    .inject({
      method,
      url: path,
      payload: body as object | undefined,
      headers: token ? { authorization: `Bearer ${token}` } : {},
    });
  return {
    status: res.statusCode,
    json: (res.body && res.headers['content-type']?.toString().includes('json') ? res.json() : null) as Json,
    headers: res.headers,
    raw: res.rawPayload,
  };
};
export const signIn = async (phone: string) => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
export const A = '/v1/admin/content';
export const publish = async (d: Json, on = app) => {
  const s = d.topic.slug as string;
  const r = await call('POST', `${A}/import`, d, admin, on);
  const draft = r.status === 200 || r.status === 201 ? r : await call('PUT', `${A}/topics/${s}/draft`, d, admin, on);
  expect(draft.status).toBe(200);
  return call('POST', `${A}/topics/${s}/publish`, { contentHash: draft.json.draft.contentHash, note: 'Checked.' }, admin, on);
};
export const manifest = async (token = doctor, s = slug) => {
  const r = await call('GET', `/v1/topics/${s}/listen`, undefined, token);
  return {
    status: r.status,
    m: r.status === 200 ? ListenManifest.parse(r.json) : null,
    json: r.json,
  };
};
export const rowsOf = (s = slug) => sql`
  select r.key, r.kind, r.status, r.priority, r.attempts, r.last_error, r.object_key, r.duration_ms
    from content.listen_recordings r
    join content.listen_scripts ls on r.key = any(ls.keys)
    join content.topics t on t.live_version_id = ls.version_id
   where t.slug = ${s}`;
export const fileKey = (path: string) => /\/media\/listen\/([0-9a-f]{64})\.mp3$/.exec(path)![1]!;
/** Ticks until nothing is left to build, queue or record (other suites' live notes share this database). */
export const settle = async () => {
  for (let i = 0; ; i++) {
    if (i === 50) throw new Error('Listen never settled');
    const t = await tick();
    if (!t.scripts && !t.queued && !t.recorded && !t.retried && !t.scriptFailures && t.stopped === null) return;
  }
};

export function listenSuite(db: { sql: Query; migrate: () => Promise<unknown> }): void {
  beforeAll(async () => {
    await db.migrate();
    sql = db.sql;
    await sql`delete from identity.code_sends where ip = '127.0.0.1'`;
    await sql`delete from identity.code_checks where ip = '127.0.0.1'`;
    app = await buildTestApp({ DATABASE_URL: url, ...base });
    recorder = app.get(ListenRecorder);
    store = app.get<ListenStore>(LISTEN_STORE);
    bucket = app.get<ObjectStore>(OBJECT_STORE);
    voiceKey = app.get<Voices>(VOICES).standard!.key(null);
    admin = await signIn(adminPhone);
    doctor = await signIn(doctorPhone);
    resident = await signIn(residentPhone);
    expect(
      (
        await call(
          'PUT',
          '/v1/path/profile',
          {
            segment: 'resident',
            residencyYear: 1,
            specialtyId: 'general-medicine',
          },
          resident,
        )
      ).status,
    ).toBe(200);
    await call('PATCH', '/v1/me', { displayName: 'Listen Admin' });
    await call('PUT', `${A}/books/${book}`, {
      title: 'Listen Book',
      edition: '1e',
      shortLabel: 'LB1',
      specialtyId: 'general-medicine',
    });
    await call('PUT', `${A}/books/${book}/chapters/1`, {
      title: 'Listening',
      pages: { from: 1, to: 50 },
    });
    await settle();
  }, 120_000);
  afterAll(async () => {
    await app?.close();
  });
}
