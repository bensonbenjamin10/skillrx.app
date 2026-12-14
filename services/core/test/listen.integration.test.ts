import { readFileSync } from 'node:fs';
import type { NestFastifyApplication } from '@nestjs/platform-fastify';
import { ListenManifest, TERMS_VERSION } from '@skillrx/contracts';
import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Env } from '../src/config/env';
import { DevVoice } from '../src/adapters/dev/dev-voice.adapter';
import { OBJECT_STORE, type ObjectStore, type SynthesisInput, type Voice, VOICES, type Voices } from '../src/modules/content';
import { readMp3 } from '../src/modules/content/domain/mp3';
import { LISTEN_STORE, type ListenStore } from '../src/modules/content/repository/listen';
import { TOPICS, type Topics } from '../src/modules/content/repository/topics';
import { LISTEN_TICK_MS, ListenRecorder } from '../src/modules/content/service/listen-recorder.service';
import { ListenScriptService } from '../src/modules/content/service/listen-script.service';
import { buildTestApp } from '../src/test-app';

// Real disposable Postgres (CLAUDE.md §5). No URL is a red run, never a skip.
const url = process.env.TEST_DATABASE_URL;
if (!url) throw new Error('TEST_DATABASE_URL must point at a disposable Postgres (a Neon branch or a local one)');

type Json = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any -- assertions read whatever came back
const CODE = '000000';
const run = String(Date.now()).slice(-8);
const adminPhone = `+9193${run}`;
const doctorPhone = `+9192${run}`;
const residentPhone = `+9191${run}`;
const book = `listen-book-${run}`;
const slug = `listen-topic-${run}`;
const fixture = JSON.parse(readFileSync(new URL('./fixtures/sample-topic.json', import.meta.url), 'utf8')) as Json;
/**
 * The fixture with a second section ("2 · Writing it", from b-cycle on), so a republish can change one section only. The
 * run is in each heading: recordings are keyed by their words, and an earlier run's notes in this database say the rest.
 */
const doc = (s = slug, edit: (d: Json) => void = () => undefined): Json => {
  const d = structuredClone(fixture);
  d.topic.slug = s;
  d.topic.book = book;
  const at = d.blocks.findIndex((b: Json) => b.id === 'b-cycle');
  d.blocks.splice(at, 0, { type: 'heading', id: 'h-writing', level: 1, text: `2 · Writing it, run ${run}` });
  d.blocks[0].text = `1 · What a fixture is, run ${run}`;
  edit(d);
  return d;
};

const base = { ADMIN_PHONES: [adminPhone], DEV_VOICE: true } satisfies Partial<Env>;
let app: NestFastifyApplication;
let sql: postgres.Sql;
let admin = '';
let doctor = '';
let resident = '';
let recorder: ListenRecorder;
let store: ListenStore;
let bucket: ObjectStore;
/** The app's dev voice key (it names the process: a restart records again into the new in-memory bucket). */
let voiceKey = '';
/** The recorder's clock, ahead of the wall clock so rows queued "now" are always due. */
let clock = Date.now() + 60_000;
const tick = (minutes = 1, r = recorder) => r.tick(new Date((clock += minutes * LISTEN_TICK_MS)));

const call = async (method: 'GET' | 'POST' | 'PUT' | 'PATCH', path: string, body?: unknown, token = admin, on = app) => {
  const res = await on.getHttpAdapter().getInstance().inject({ method, url: path, payload: body as object | undefined, headers: token ? { authorization: `Bearer ${token}` } : {} });
  return { status: res.statusCode, json: (res.body && res.headers['content-type']?.toString().includes('json') ? res.json() : null) as Json, headers: res.headers, raw: res.rawPayload };
};
const signIn = async (phone: string) => {
  await call('POST', '/v1/auth/start', { phone }, '');
  return (await call('POST', '/v1/auth/verify', { phone, code: CODE, termsVersion: TERMS_VERSION }, '')).json.accessToken as string;
};
const A = '/v1/admin/content';
const publish = async (d: Json, on = app) => {
  const s = d.topic.slug as string;
  const r = await call('POST', `${A}/import`, d, admin, on);
  const draft = r.status === 200 || r.status === 201 ? r : await call('PUT', `${A}/topics/${s}/draft`, d, admin, on);
  expect(draft.status).toBe(200);
  return call('POST', `${A}/topics/${s}/publish`, { contentHash: draft.json.draft.contentHash, note: 'Checked.' }, admin, on);
};
const manifest = async (token = doctor, s = slug) => {
  const r = await call('GET', `/v1/topics/${s}/listen`, undefined, token);
  return { status: r.status, m: r.status === 200 ? ListenManifest.parse(r.json) : null, json: r.json };
};
const rowsOf = (s = slug) => sql<Json[]>`
  select r.key, r.kind, r.status, r.priority, r.attempts, r.last_error, r.object_key, r.duration_ms
    from content.listen_recordings r
    join content.listen_scripts ls on r.key = any(ls.keys)
    join content.topics t on t.live_version_id = ls.version_id
   where t.slug = ${s}`;
const fileKey = (path: string) => /\/media\/listen\/([0-9a-f]{64})\.mp3$/.exec(path)![1]!;
/** Ticks until nothing is left to build, queue or record (other suites' live notes share this database). */
const settle = async () => {
  for (let i = 0; ; i++) {
    if (i === 50) throw new Error('Listen never settled');
    const t = await tick();
    if (!t.scripts && !t.queued && !t.recorded && !t.retried && !t.scriptFailures && t.stopped === null) return;
  }
};

beforeAll(async () => {
  await runMigrations(url);
  sql = postgres(url, { max: 1, onnotice: () => undefined });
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
  expect((await call('PUT', '/v1/path/profile', { segment: 'resident', residencyYear: 1, specialtyId: 'general-medicine' }, resident)).status).toBe(200);
  await call('PATCH', '/v1/me', { displayName: 'Listen Admin' });
  await call('PUT', `${A}/books/${book}`, { title: 'Listen Book', edition: '1e', shortLabel: 'LB1', specialtyId: 'general-medicine' });
  await call('PUT', `${A}/books/${book}/chapters/1`, { title: 'Listening', pages: { from: 1, to: 50 } });
  await settle();
}, 120_000);
afterAll(async () => {
  await app?.close();
  await sql?.end();
});

describe('Listen (R1-25 P2a): a published note is recorded and a doctor’s manifest plays it', () => {
  let firstKeys: Json[] = [];

  it('publish writes nothing of Listen; the next tick builds the script and queues its files; the tick after records them', async () => {
    expect((await publish(doc())).status).toBe(200);
    // Nothing in the publish transaction: no script yet, and the manifest says so (404 for the seconds before a tick).
    expect((await sql`select count(*)::int as n from content.listen_scripts ls join content.topics t on t.live_version_id = ls.version_id where t.slug = ${slug}`)[0]!.n).toBe(0);
    expect((await manifest()).status).toBe(404);

    recorder.timeBoxMs = 0; // build and queue, record nothing
    const queued = await tick();
    recorder.timeBoxMs = 4 * 60_000;
    expect(queued).toMatchObject({ recorded: 0, stopped: 'time' });
    expect(queued.scripts).toBeGreaterThan(0);
    const pending = await rowsOf();
    expect(pending.length).toBeGreaterThan(4);
    // Its sections are new words (a question or the phrases may already be recorded for an earlier note: same words, same file).
    expect(pending.filter((r) => r.kind === 'section').every((r) => r.status === 'pending' && r.priority === 1)).toBe(true);
    expect(pending.map((r) => r.kind).sort()).toEqual(expect.arrayContaining(['phrases', 'section', 'question']));
    // Before anything is recorded the voice is "recording" and no section plays.
    const early = (await manifest()).m!;
    expect([early.voices[0]!.state, early.sections.every((s) => !s.ready.standard)]).toEqual(['recording', true]);

    await settle();
    firstKeys = await rowsOf();
    expect(firstKeys.every((r) => r.status === 'ready' && r.object_key === `listen/${r.key}.mp3`)).toBe(true);
  });

  it('the manifest: every section ready with its file and sentence times, at the doctor’s depth', async () => {
    const { m } = await manifest();
    expect(m!.voices[0]).toEqual({ voice: 'standard', state: 'ready', ready: 2, total: 2 });
    expect(m!.voices[1]!.state).toBe('unavailable');
    expect(m!.sections.map((s) => s.id)).toEqual(['h-what', 'h-writing']);
    for (const s of m!.sections) {
      expect(s.ready.standard).toBe(true);
      const times = s.sentences.map((x) => x.at.standard!);
      expect(times[0]![0]).toBe(0);
      for (let i = 1; i < times.length; i++) expect(times[i]![0]).toBe(times[i - 1]![1]);
      expect(times.at(-1)![1]).toBeLessThanOrEqual(s.durationMs.standard!);
    }
    const check = m!.sections[0]!.cues.find((c) => c.kind === 'check')!;
    expect(check.kind === 'check' && check.clip?.standard?.segments.stem).toBeTruthy();
    expect(m!.phrases.standard!.segments.notRecorded).toBeDefined();
    // The resident does not see the PG-only mnemonic: section 2 is another recording, with fewer sentences.
    const r = (await manifest(resident)).m!;
    expect(r.sections[1]!.audio.standard!.path).not.toBe(m!.sections[1]!.audio.standard!.path);
    expect(r.sections[1]!.sentences.length).toBeLessThan(m!.sections[1]!.sentences.length);
    expect(r.sections[0]!.audio.standard!.path).toBe(m!.sections[0]!.audio.standard!.path);
  });

  it('the audio: 401 without a pass; with one, a 302 to the bytes (static routes, never the pictures controller); the file measures what the manifest says', async () => {
    const { m } = await manifest();
    const s = m!.sections[0]!;
    const path = s.audio.standard!.path;
    expect((await call('GET', path, undefined, '')).status).toBe(401);
    const pass = (await call('GET', '/v1/media/pass', undefined, doctor)).json.pass as string;
    const to = await call('GET', `${path}?p=${encodeURIComponent(pass)}`, undefined, '');
    expect([to.status, to.headers['cache-control']]).toEqual([302, 'private, no-store']);
    expect(to.headers.location).toBe(`/media/listen-local/${fileKey(path)}.mp3?p=${encodeURIComponent(pass)}`);
    const bytes = await call('GET', to.headers.location as string, undefined, '');
    expect([bytes.status, bytes.headers['content-type']]).toEqual([200, 'audio/mpeg']);
    expect(Math.round(readMp3(new Uint8Array(bytes.raw)).durationMs)).toBe(s.durationMs.standard);
    expect(bytes.raw.length).toBe(s.audio.standard!.bytes);
    expect((await call('GET', `/media/listen/${'0'.repeat(64)}.mp3?p=${encodeURIComponent(pass)}`, undefined, '')).status).toBe(404);
    expect((await call('GET', `/media/listen-local/${'0'.repeat(64)}.mp3?p=${encodeURIComponent(pass)}`, undefined, '')).status).toBe(404);
  });

  it('a republish re-records only the changed section, first; unchanged sections play at once; a failed file gets one more try', async () => {
    // One of this note's question files failed for good earlier: a new version gives it one more try (v2 L3).
    const q = firstKeys.find((r) => r.kind === 'question')!;
    await sql`update content.listen_recordings set status = 'failed', last_error = 'VOICE_TEXT_REFUSED' where key = ${q.key}`;
    const before = new Map(firstKeys.map((r) => [r.key, r]));
    expect((await publish(doc(slug, (d) => (d.blocks.find((b: Json) => b.id === 'b-cycle').content = [{ text: 'Write, then read twice, then check.' }])))).status).toBe(200);
    recorder.timeBoxMs = 0;
    await tick();
    recorder.timeBoxMs = 4 * 60_000;
    const now = await rowsOf();
    const fresh = now.filter((r) => !before.has(r.key));
    // Section 2 has two depth variants, and the edit is in both: two new files, recorded first (priority 0).
    expect(fresh.map((r) => [r.kind, r.status, r.priority])).toEqual([
      ['section', 'pending', 0],
      ['section', 'pending', 0],
    ]);
    expect(now.find((r) => r.key === q.key)).toMatchObject({ status: 'pending', attempts: 0, last_error: null });
    const m = (await manifest()).m!;
    expect(m.version).toBe(2);
    expect([m.voices[0]!.state, m.sections[0]!.ready.standard, m.sections[1]!.ready.standard, m.sections[1]!.audio]).toEqual(['partial', true, false, {}]);
    // The unchanged section plays from the same file as before.
    expect(fileKey(m.sections[0]!.audio.standard!.path)).toBe(firstKeys.find((r) => r.key === fileKey(m.sections[0]!.audio.standard!.path))!.key);
    await settle();
    const after = (await manifest()).m!;
    expect([after.voices[0]!.state, after.sections[1]!.ready.standard]).toEqual(['ready', true]);
  });

  it('a recorder that crashed mid-file loses its lease; another records the row once, and the late finish writes nothing', async () => {
    // Every file of the note again (the admin's full re-record), then a recorder whose voice never answers claims one.
    expect((await call('POST', `${A}/topics/${slug}/listen/record`, { failedOnly: false })).json.reset).toBeGreaterThan(0);
    let release: () => void = () => undefined;
    const hanging: Voice = { key: () => voiceKey, maxChunk: { chars: 2500, bytes: 4500 }, synthesize: (i: SynthesisInput) => new Promise((ok) => (release = () => ok(new DevVoice().synthesize(i)))) };
    const env = { ...app.get(ListenRecorder)['env'] } as Env;
    const crashed = new ListenRecorder(store, app.get<Topics>(TOPICS), app.get(ListenScriptService), { standard: hanging, teacher: null }, env, bucket);
    const stuck = crashed.tick(new Date((clock += LISTEN_TICK_MS)));
    for (let i = 0; i < 100 && !(await sql`select 1 from content.listen_recordings where status = 'recording'`).length; i++) await new Promise((r) => setTimeout(r, 20));
    const [held] = await sql<Json[]>`select key, lease_token from content.listen_recordings where status = 'recording'`;
    expect(held).toBeDefined();
    // Before the lease runs out nobody else takes it; after it, the next tick here records it.
    const during = await tick(1);
    expect((await sql`select status from content.listen_recordings where key = ${held!.key}`)[0]!.status).toBe('recording');
    expect(during.lost).toBe(0);
    await tick(11);
    expect((await sql`select status, attempts from content.listen_recordings where key = ${held!.key}`)[0]).toMatchObject({ status: 'ready', attempts: 2 });
    release();
    expect((await stuck).lost).toBe(1);
    expect((await rowsOf()).every((r) => r.status === 'ready')).toBe(true);
  });

  it('two recorders on one database never hold the same file at once', async () => {
    expect((await call('POST', `${A}/topics/${slug}/listen/record`, { failedOnly: false })).status).toBe(200);
    const said: string[][] = [[], []];
    const counting = (n: number): Voice => ({ key: () => voiceKey, maxChunk: { chars: 2500, bytes: 4500 }, synthesize: async (i) => (said[n]!.push(JSON.stringify(i.sentences)), new Promise((ok) => setTimeout(() => ok(new DevVoice().synthesize(i)), 15))) });
    const env = { ...app.get(ListenRecorder)['env'] } as Env;
    const make = (n: number) => new ListenRecorder(store, app.get<Topics>(TOPICS), app.get(ListenScriptService), { standard: counting(n), teacher: null }, env, bucket);
    const now = new Date((clock += LISTEN_TICK_MS));
    const [a, b] = await Promise.all([make(0).tick(now), make(1).tick(now)]);
    expect(a.recorded + b.recorded).toBe((await rowsOf()).length);
    expect(a.lost + b.lost).toBe(0);
    const firsts = [...said[0]!, ...said[1]!];
    expect(new Set(firsts).size).toBe(firsts.length);
  });

  it('the admin sees the recordings per note and can record a note again; a doctor cannot; no teacher’s voice yet', async () => {
    const st = await call('GET', `${A}/listen/status?topic=${slug}`);
    expect(st.status).toBe(200);
    expect(st.json.voices[0]).toMatchObject({ voice: 'standard', bound: true, key: voiceKey, budget: 1_000_000 });
    expect(st.json.notes).toEqual([expect.objectContaining({ slug, version: 2, script: 'built', failed: 0, pending: 0, stale: 0, queuedFor: voiceKey })]);
    expect((await call('GET', `${A}/listen/status`, undefined, doctor)).status).toBe(403);
    expect((await call('POST', `${A}/topics/${slug}/listen/record`, {}, doctor)).status).toBe(403);
    expect((await call('POST', `${A}/topics/${slug}/listen/record`, { voice: 'teacher' })).json.error.code).toBe('DEPENDENCY_UNAVAILABLE');
    expect((await call('POST', `${A}/topics/no-such-topic-${run}/listen/record`, {})).status).toBe(404);
    expect((await call('GET', `${A}/listen/status?topic=no-such-topic-${run}`)).status).toBe(404);
  });

  it('a script whose build throws is recorded, retried three times in all, and built again on record_listen', async () => {
    const other = `${slug}-broken`;
    const scripts = app.get(ListenScriptService);
    const real = scripts.build.bind(scripts);
    scripts.build = async () => {
      throw new Error('a rule this note breaks');
    };
    try {
      expect((await publish(doc(other, (d) => (d.blocks.find((b: Json) => b.id === 'b-cycle').content = [{ text: 'A note whose script will not build.' }])))).status).toBe(200);
      for (let i = 0; i < 4; i++) await tick();
      expect((await sql`select ls.script is null as empty, ls.failed_code, ls.failures from content.listen_scripts ls join content.topics t on t.live_version_id = ls.version_id where t.slug = ${other}`)[0]).toEqual({ empty: true, failed_code: 'LISTEN_SCRIPT_FAILED', failures: 3 });
      expect((await manifest(doctor, other)).status).toBe(404);
      expect((await call('GET', `${A}/listen/status?topic=${other}`)).json.notes[0]).toMatchObject({ script: 'failed', scriptError: 'LISTEN_SCRIPT_FAILED' });
    } finally {
      scripts.build = real;
    }
    expect((await tick()).scripts).toBe(0); // three failures: it waits for an admin
    expect((await call('POST', `${A}/topics/${other}/listen/record`, {})).status).toBe(200);
    await settle();
    expect((await manifest(doctor, other)).m!.voices[0]!.state).toBe('ready');
  });

  it('publish succeeds when Listen cannot write: the note is live, and its files come once the fault is gone', async () => {
    const third = `${slug}-third`;
    await sql.unsafe(`create or replace function content.listen_test_refuse() returns trigger language plpgsql as $$ begin raise exception 'listen refuses writes'; end $$`);
    await sql.unsafe(`create trigger listen_test_refuse before insert on content.listen_recordings for each row execute function content.listen_test_refuse()`);
    // A second app whose recorder runs on its own, as in production: the publish nudges it after the commit.
    const live = await buildTestApp({ DATABASE_URL: url!, ...base, LISTEN_RECORDER_ENABLED: true });
    try {
      expect((await publish(doc(third, (d) => (d.blocks.find((b: Json) => b.id === 'b-cycle').content = [{ text: 'A note published while Listen cannot write.' }])), live)).status).toBe(200);
      await live.get(ListenRecorder).onApplicationShutdown(); // waits for the nudged tick
      expect((await call('GET', `/v1/topics/${third}`, undefined, doctor)).status).toBe(200);
      expect((await sql`select count(*)::int as n from content.listen_scripts ls join content.topics t on t.live_version_id = ls.version_id where t.slug = ${third}`)[0]!.n).toBe(0);
    } finally {
      await sql.unsafe(`drop trigger listen_test_refuse on content.listen_recordings`);
      await sql.unsafe(`drop function content.listen_test_refuse()`);
      await live.close();
    }
    await settle();
    expect((await manifest(doctor, third)).m!.voices[0]!.state).toBe('ready');
  });

  it('the monthly sweep deletes files no live note uses, and keeps every live one; withdrawn, the note has no manifest', async () => {
    const live = new Set((await rowsOf()).map((r) => r.key));
    const gone = firstKeys.filter((r) => !live.has(r.key));
    expect(gone.length).toBe(2); // the two section 2 files of version 1
    const swept = await recorder.sweep(new Date(Date.now() + 2 * 86_400_000));
    expect(swept.rows).toBeGreaterThanOrEqual(2);
    for (const g of gone) {
      expect((await sql`select 1 from content.listen_recordings where key = ${g.key}`).length).toBe(0);
      expect(await bucket.get(`listen/${g.key}.mp3`)).toBeNull();
    }
    for (const k of live) expect(await bucket.get(`listen/${k}.mp3`)).not.toBeNull();
    expect((await call('POST', `${A}/topics/${slug}/withdraw`, { reason: 'Testing Listen.' })).status).toBe(200);
    expect((await manifest()).status).toBe(404);
  });
});
