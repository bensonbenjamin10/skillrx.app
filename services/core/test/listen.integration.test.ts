import { runMigrations } from '@skillrx/db';
import postgres from 'postgres';
import { afterAll, describe, expect, it, vi } from 'vitest';
import type { Env } from '../src/config/env';
import { DevVoice } from '../src/adapters/dev/dev-voice.adapter';
import { S3Store } from '../src/adapters/s3/s3-store.adapter';
import { OBJECT_STORE, type SynthesisInput, type Voice } from '../src/modules/content';
import { readMp3 } from '../src/modules/content/domain/mp3';
import { TOPICS, type Topics } from '../src/modules/content/repository/topics';
import { BucketCheckService } from '../src/modules/content/service/bucket-check.service';
import { ListenRecorder } from '../src/modules/content/service/listen-recorder.service';
import { ListenScriptService } from '../src/modules/content/service/listen-script.service';
import { buildTestApp } from '../src/test-app';
import {
  A,
  app,
  base,
  bucket,
  call,
  doc,
  doctor,
  fileKey,
  type Json,
  later,
  manifest,
  publish,
  recorder,
  resident,
  rowsOf,
  run,
  settle,
  slug,
  store,
  tick,
  url,
  voiceKey,
  listenSuite,
} from './listen-harness';

const sql = postgres(url, { max: 1, onnotice: () => undefined });
listenSuite({ sql, migrate: () => runMigrations(url) });
afterAll(() => sql.end());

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
    // Each file is named for the claim that wrote it (review M2).
    expect(firstKeys.every((r) => r.status === 'ready' && new RegExp(`^listen/${r.key}/[0-9a-f-]{36}\\.mp3$`).test(r.object_key))).toBe(true);
  });

  it('the manifest: every section ready with its file and sentence times, at the doctor’s depth', async () => {
    const { m } = await manifest();
    expect(m!.voices[0]).toEqual({
      voice: 'standard',
      state: 'ready',
      ready: 2,
      total: 2,
    });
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
    const file = (await sql`select object_key from content.listen_recordings where key = ${fileKey(path)}`)[0]!.object_key as string;
    expect(to.headers.location).toBe(`/media/listen-local/${file.slice('listen/'.length)}?p=${encodeURIComponent(pass)}`);
    const bytes = await call('GET', to.headers.location as string, undefined, '');
    expect([bytes.status, bytes.headers['content-type']]).toEqual([200, 'audio/mpeg']);
    expect(Math.round(readMp3(new Uint8Array(bytes.raw)).durationMs)).toBe(s.durationMs.standard);
    expect(bytes.raw.length).toBe(s.audio.standard!.bytes);
    expect((await call('GET', `/media/listen/${'0'.repeat(64)}.mp3?p=${encodeURIComponent(pass)}`, undefined, '')).status).toBe(404);
    expect((await call('GET', `/media/listen-local/${'0'.repeat(64)}.mp3?p=${encodeURIComponent(pass)}`, undefined, '')).status).toBe(404);
    expect((await call('GET', `/media/listen-local/${'0'.repeat(64)}/${'0'.repeat(8)}-0000-0000-0000-${'0'.repeat(12)}.mp3?p=${encodeURIComponent(pass)}`, undefined, '')).status).toBe(404);
  });

  it('outside local, the audio route answers a 302 to a link the bucket signed for an hour; no bucket is 503 (P2b)', async () => {
    const { m } = await manifest();
    const path = m!.sections[0]!.audio.standard!.path;
    const file = (await sql`select object_key from content.listen_recordings where key = ${fileKey(path)}`)[0]!.object_key as string;
    const pass = (await call('GET', '/v1/media/pass', undefined, doctor)).json.pass as string;
    const signs = new S3Store({ endpoint: 'https://t3.storageapi.dev', bucket: 'media-test', region: 'auto', accessKeyId: 'AK', secretAccessKey: 'SK', urlStyle: 'virtual-host' });
    for (const [objects, want] of [[signs, 302], [null, 503]] as const) {
      // Twilio's names only satisfy staging's boot; no sign-in happens on this app (the pass comes from the local one).
      const twilio = { TWILIO_ACCOUNT_SID: 'AC0', TWILIO_AUTH_TOKEN: 't', TWILIO_VERIFY_SERVICE_SID: 'VA0' };
      const staging = await buildTestApp({ DATABASE_URL: url, APP_ENV: 'staging', ...twilio }, [{ token: OBJECT_STORE, value: objects }]);
      try {
        expect((await call('GET', path, undefined, '', staging)).status).toBe(401);
        const to = await call('GET', `${path}?p=${encodeURIComponent(pass)}`, undefined, '', staging);
        expect(to.status).toBe(want);
        if (want === 503) {
          expect(to.json.error.code).toBe('DEPENDENCY_UNAVAILABLE');
          continue;
        }
        expect(to.headers['cache-control']).toBe('private, no-store');
        const link = new URL(to.headers.location as string);
        expect(`${link.origin}${link.pathname}`).toBe(`https://media-test.t3.storageapi.dev/${file}`);
        expect([link.searchParams.get('X-Amz-Expires'), link.searchParams.get('X-Amz-SignedHeaders')]).toEqual(['3600', 'host']);
        expect(link.searchParams.get('X-Amz-Signature')).toMatch(/^[0-9a-f]{64}$/);
        // The pass never travels to the bucket, and a file not recorded is still 404 before any link is made.
        expect(link.searchParams.has('p')).toBe(false);
        expect((await call('GET', `/media/listen/${'0'.repeat(64)}.mp3?p=${encodeURIComponent(pass)}`, undefined, '', staging)).status).toBe(404);
        // The local byte route does not exist outside local.
        expect((await call('GET', `/media/listen-local/${file.slice('listen/'.length)}?p=${encodeURIComponent(pass)}`, undefined, '', staging)).status).toBe(404);
      } finally {
        await staging.close();
      }
    }
  });

  it('outside local, boot keeps the bucket CORS rule for this env\'s https origins and probes the newest ready file with Range (R1-182)', async () => {
    const newest = (await sql`select object_key from content.listen_recordings where status = 'ready' and object_key is not null order by recorded_at desc nulls last limit 1`)[0]!.object_key as string;
    const seen: Array<{ url: URL; method: string; headers: Record<string, string> }> = [];
    const answers = [new Response(null, { status: 404 }), new Response(null, { status: 200 }), new Response(new Uint8Array(2), { status: 206, headers: { 'content-range': 'bytes 0-1/9000', 'access-control-allow-origin': 'https://learner.example.test' } })];
    const fake = (async (u: URL | string, init: RequestInit) => (seen.push({ url: new URL(String(u)), method: String(init.method), headers: init.headers as Record<string, string> }), answers.shift()!)) as unknown as typeof fetch;
    const objects = new S3Store({ endpoint: 'https://t3.storageapi.dev', bucket: 'media-test', region: 'auto', accessKeyId: 'AK', secretAccessKey: 'SK', urlStyle: 'virtual-host' }, fake);
    const twilio = { TWILIO_ACCOUNT_SID: 'AC0', TWILIO_AUTH_TOKEN: 't', TWILIO_VERIFY_SERVICE_SID: 'VA0' };
    const env = { DATABASE_URL: url, APP_ENV: 'staging' as const, ...twilio, STORAGE_CORS_ENSURE: true, CORS_ORIGINS: 'https://learner.example.test,http://localhost:8081', LEARNER_WEB_URL: 'https://learner.example.test/' };
    const staging = await buildTestApp(env, [{ token: OBJECT_STORE, value: objects }]);
    const out = vi.spyOn(process.stdout, 'write').mockReturnValue(true);
    try {
      expect(staging.get(BucketCheckService).enabled).toBe(true);
      await staging.get(BucketCheckService).run();
      const lines = out.mock.calls.map((c) => String(c[0])).filter((l) => l.includes('STORAGE_')).map((l) => JSON.parse(l) as Json);
      expect(lines.map((l) => l.code)).toEqual(['STORAGE_CORS_SET', 'STORAGE_RANGE_OK']);
      expect(lines[0]).toMatchObject({ replaced: 0 });
      expect(lines[1]).toMatchObject({ corsAllowed: true });
    } finally {
      out.mockRestore();
      await staging.close();
    }
    expect(seen.map((s) => [s.method, `${s.url.origin}${s.url.pathname}${s.url.search.startsWith('?cors') ? s.url.search : ''}`])).toEqual([
      ['GET', 'https://media-test.t3.storageapi.dev/?cors'],
      ['PUT', 'https://media-test.t3.storageapi.dev/?cors'],
      ['GET', `https://media-test.t3.storageapi.dev/${newest}`],
    ]);
    expect(seen[1]!.headers['content-md5']).toMatch(/^[A-Za-z0-9+/]{22}==$/);
    expect(seen[2]!.headers).toEqual({ range: 'bytes=0-1', origin: 'https://learner.example.test' });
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
    expect(now.find((r) => r.key === q.key)).toMatchObject({
      status: 'pending',
      attempts: 0,
      last_error: null,
    });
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
    expect(
      (
        await call('POST', `${A}/topics/${slug}/listen/record`, {
          failedOnly: false,
        })
      ).json.reset,
    ).toBeGreaterThan(0);
    let release: () => void = () => undefined;
    const hanging: Voice = {
      key: () => voiceKey,
      maxChunk: { chars: 2500, bytes: 4500 },
      synthesize: (i: SynthesisInput) => new Promise((ok) => (release = () => ok(new DevVoice().synthesize(i)))),
    };
    const env = { ...app.get(ListenRecorder)['env'] } as Env;
    const crashed = new ListenRecorder(store, app.get<Topics>(TOPICS), app.get(ListenScriptService), { standard: hanging, teacher: null }, env, bucket);
    const stuck = crashed.tick(later());
    for (let i = 0; i < 100 && !(await sql`select 1 from content.listen_recordings where status = 'recording'`).length; i++) await new Promise((r) => setTimeout(r, 20));
    const [held] = await sql<Json[]>`select key, lease_token from content.listen_recordings where status = 'recording'`;
    expect(held).toBeDefined();
    // Before the lease runs out nobody else takes it; after it, the next tick here records it.
    const during = await tick(1);
    expect((await sql`select status from content.listen_recordings where key = ${held!.key}`)[0]!.status).toBe('recording');
    expect(during.lost).toBe(0);
    await tick(11);
    expect((await sql`select status, attempts from content.listen_recordings where key = ${held!.key}`)[0]).toMatchObject({ status: 'ready', attempts: 2 });
    const winner = (await sql`select object_key from content.listen_recordings where key = ${held!.key}`)[0]!.object_key as string;
    release();
    expect((await stuck).lost).toBe(1);
    expect((await rowsOf()).every((r) => r.status === 'ready')).toBe(true);
    // The late writer wrote no file over the winner's, and left none of its own (review M2).
    expect(winner).not.toContain(held!.lease_token as string);
    expect(await bucket.get(winner)).not.toBeNull();
    expect(await bucket.get(`listen/${held!.key}/${held!.lease_token}.mp3`)).toBeNull();
  });

  it('two recorders on one database never hold the same file at once', async () => {
    expect(
      (
        await call('POST', `${A}/topics/${slug}/listen/record`, {
          failedOnly: false,
        })
      ).status,
    ).toBe(200);
    const said: string[][] = [[], []];
    const counting = (n: number): Voice => ({
      key: () => voiceKey,
      maxChunk: { chars: 2500, bytes: 4500 },
      synthesize: async (i) => (said[n]!.push(JSON.stringify(i.sentences)), new Promise((ok) => setTimeout(() => ok(new DevVoice().synthesize(i)), 15))),
    });
    const env = { ...app.get(ListenRecorder)['env'] } as Env;
    const make = (n: number) => new ListenRecorder(store, app.get<Topics>(TOPICS), app.get(ListenScriptService), { standard: counting(n), teacher: null }, env, bucket);
    const now = later();
    const [a, b] = await Promise.all([make(0).tick(now), make(1).tick(now)]);
    expect(a.recorded + b.recorded).toBe((await rowsOf()).length);
    expect(a.lost + b.lost).toBe(0);
    const firsts = [...said[0]!, ...said[1]!];
    expect(new Set(firsts).size).toBe(firsts.length);
  });

  it('the admin sees the recordings per note and can record a note again; a doctor cannot; no teacher’s voice yet', async () => {
    const st = await call('GET', `${A}/listen/status?topic=${slug}`);
    expect(st.status).toBe(200);
    expect(st.json.voices[0]).toMatchObject({
      voice: 'standard',
      bound: true,
      key: voiceKey,
      budget: 1_000_000,
    });
    expect(st.json.notes).toEqual([
      expect.objectContaining({
        slug,
        version: 2,
        script: 'built',
        failed: 0,
        pending: 0,
        stale: 0,
        queuedFor: voiceKey,
      }),
    ]);
    expect((await call('GET', `${A}/listen/status`, undefined, doctor)).status).toBe(403);
    expect((await call('POST', `${A}/topics/${slug}/listen/record`, {}, doctor)).status).toBe(403);
    expect(
      (
        await call('POST', `${A}/topics/${slug}/listen/record`, {
          voice: 'teacher',
        })
      ).json.error.code,
    ).toBe('DEPENDENCY_UNAVAILABLE');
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
      expect(
        (
          await sql`select ls.script is null as empty, ls.failed_code, ls.failures from content.listen_scripts ls join content.topics t on t.live_version_id = ls.version_id where t.slug = ${other}`
        )[0],
      ).toEqual({
        empty: true,
        failed_code: 'LISTEN_SCRIPT_FAILED',
        failures: 3,
      });
      expect((await manifest(doctor, other)).status).toBe(404);
      expect((await call('GET', `${A}/listen/status?topic=${other}`)).json.notes[0]).toMatchObject({
        script: 'failed',
        scriptError: 'LISTEN_SCRIPT_FAILED',
      });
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
    const live = await buildTestApp({
      DATABASE_URL: url,
      ...base,
      LISTEN_RECORDER_ENABLED: true,
    });
    try {
      expect(
        (
          await publish(
            doc(third, (d) => (d.blocks.find((b: Json) => b.id === 'b-cycle').content = [{ text: 'A note published while Listen cannot write.' }])),
            live,
          )
        ).status,
      ).toBe(200);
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
});
