import { readFileSync } from 'node:fs';
import { type ListenVoice, TopicDocument } from '@skillrx/contracts';
import { describe, expect, it, vi } from 'vitest';
import type { Env } from '../../../config/env';
import { readMp3 } from '../domain/mp3';
import type { BuildStamp, ClaimedRow, Finished, ListenStore, QueuedVoice, ScriptWrite, Unscripted } from '../repository/listen';
import type { Topics } from '../repository/topics';
import { LEASE_MS, ListenRecorder } from './listen-recorder.service';
import type { ListenScriptService } from './listen-script.service';
import { ListenScriptService as Scripts } from './listen-script.service';
import type { ObjectStore, StoredObject } from './media-ports';
import { type SynthesisInput, type Voice, VoiceFailure } from './voice-ports';

const doc = TopicDocument.parse(JSON.parse(readFileSync(new URL('../../../../../../content/medicine/diabetic-ketoacidosis.json', import.meta.url), 'utf8')));
const T0 = new Date('2026-12-14T10:00:00Z');
const at = (min: number) => new Date(T0.getTime() + min * 60_000);

/** A row in the fake store, with the same claim, lease and budget rules as the real one (the integration test runs those on Postgres). */
interface Row extends ClaimedRow {
  status: 'pending' | 'recording' | 'ready' | 'failed';
  priority: number;
  order: number;
  nextTryAt: Date;
  claimedUntil: Date | null;
  inputChars: number;
  lastError: string | null;
  lastErrorItem: string | null;
  done: Finished | null;
  recordedAt: Date | null;
}
class FakeStore implements ListenStore {
  readonly rows = new Map<string, Row>();
  readonly scripts = new Map<string, ScriptWrite>();
  readonly failures: string[] = [];
  readonly spent: Array<{ voice: ListenVoice; key: string; chunkKey: string; chars: number }> = [];
  todo: Unscripted[] = [];
  private n = 0;
  async unscripted(_limit: number, stamp: BuildStamp) {
    const older = (s: BuildStamp) => s.rulesVersion < stamp.rulesVersion || (s.rulesVersion === stamp.rulesVersion && (s.recordingVersion < stamp.recordingVersion || (s.recordingVersion === stamp.recordingVersion && s.lexiconVersion < stamp.lexiconVersion)));
    return this.todo.flatMap((u) => {
      const had = this.scripts.get(u.versionId);
      return !had ? [u] : older(had.stamp) ? [{ ...u, stale: true }] : [];
    });
  }
  async writeScript(w: ScriptWrite) {
    this.scripts.set(w.versionId, w);
    if (w.voice) this.insert(w.voice, w.priority);
    return true;
  }
  insert(q: QueuedVoice, priority: number) {
    for (const r of q.rows)
      if (!this.rows.has(r.key))
        this.rows.set(r.key, {
          key: r.key, kind: r.kind, voice: q.voice, voiceKey: q.key, input: r.input, attempts: 0, leaseToken: '', status: r.inputChars > q.maxChars ? 'failed' : 'pending',
          priority, order: this.n++, nextTryAt: T0, claimedUntil: null, inputChars: r.inputChars, lastError: r.inputChars > q.maxChars ? 'LISTEN_SECTION_TOO_LONG' : null, lastErrorItem: null, done: null, recordedAt: null,
        });
  }
  async scriptFailed(f: { versionId: string; code: string }) {
    this.failures.push(`${f.versionId}:${f.code}`);
  }
  async unqueued() {
    return [];
  }
  async queue() {}
  async claim(voice: ListenVoice, budget: number, leaseMs: number, now: Date): Promise<ClaimedRow | 'budget' | null> {
    const cand = [...this.rows.values()]
      .filter((r) => r.voice === voice && ((r.status === 'pending' && r.nextTryAt <= now) || (r.status === 'recording' && r.claimedUntil! < now)))
      .sort((a, b) => a.priority - b.priority || a.order - b.order)[0];
    if (!cand) return null;
    if ((await this.spentToday(voice)) + cand.inputChars > budget) return 'budget';
    Object.assign(cand, { status: 'recording', claimedUntil: new Date(now.getTime() + leaseMs), leaseToken: `t${this.n++}`, attempts: cand.attempts + 1 });
    return { ...cand };
  }
  private held(key: string, token: string) {
    const r = this.rows.get(key);
    return r && r.status === 'recording' && r.leaseToken === token ? r : null;
  }
  async holds(key: string, token: string) {
    return !!this.held(key, token);
  }
  async spend(s: { voice: ListenVoice; key: string; chunkKey: string; chars: number }) {
    this.spent.push(s);
  }
  async finish(key: string, token: string, d: Finished, now: Date) {
    const r = this.held(key, token);
    const replaced = r?.done?.objectKey ?? null;
    if (r) Object.assign(r, { status: 'ready', done: d, recordedAt: now, claimedUntil: null, leaseToken: '' });
    return { won: !!r, replaced: r ? replaced : null };
  }
  async fail(key: string, token: string, code: string, item: string | null, retryAt: Date | null) {
    const r = this.held(key, token);
    if (r) Object.assign(r, { status: retryAt ? 'pending' : 'failed', nextTryAt: retryAt ?? r.nextTryAt, lastError: code, lastErrorItem: item, claimedUntil: null, leaseToken: '' });
    return !!r;
  }
  async release(key: string, token: string) {
    const r = this.held(key, token);
    if (r) Object.assign(r, { status: 'pending', attempts: r.attempts - 1, claimedUntil: null, leaseToken: '' });
  }
  async spentToday(voice?: ListenVoice) {
    return this.spent.filter((s) => s.voice === voice).reduce((n, s) => n + s.chars, 0);
  }
  liveScript = () => Promise.reject(new Error('unused'));
  recordings = () => Promise.reject(new Error('unused'));
  readyFile = () => Promise.reject(new Error('unused'));
  latestReadyFile = () => Promise.reject(new Error('unused'));
  status = () => Promise.reject(new Error('unused'));
  reset = () => Promise.reject(new Error('unused'));
  sweep = async () => ({ rows: 1, objects: ['listen/old.mp3', 'listen/chunks/gone.mp3'] });
  byKind = (k: string) => [...this.rows.values()].filter((r) => r.kind === k);
}

class Bucket implements ObjectStore {
  readonly objects = new Map<string, StoredObject>();
  async put(key: string, bytes: Uint8Array, contentType: string) {
    this.objects.set(key, { bytes, contentType });
  }
  async get(key: string) {
    return this.objects.get(key) ?? null;
  }
  async delete(key: string) {
    this.objects.delete(key);
  }
  async signedGetUrl() {
    return null;
  }
}

/** A voice that says each sentence as N silent MPEG-2 frames (24 ms each); `fail` decides per call. */
class FakeVoice implements Voice {
  readonly calls: SynthesisInput[] = [];
  fail: (input: SynthesisInput, call: number) => Error | null = () => null;
  layer2 = false;
  constructor(readonly maxChunk = { chars: 2500, bytes: 4500 }) {}
  key() {
    return 'fake:1';
  }
  async synthesize(input: SynthesisInput) {
    this.calls.push(input);
    const e = this.fail(input, this.calls.length);
    if (e) throw e;
    const frames = input.sentences.map((s) => Math.max(1, Math.ceil(s.spoken.length / 20)));
    const total = frames.reduce((a, b) => a + b, 0);
    const len = this.layer2 ? 208 : 96;
    const mp3 = new Uint8Array(total * len);
    for (let i = 0; i < total; i++) mp3.set(this.layer2 ? [0xff, 0xfb, 0x50, 0xc0] : [0xff, 0xf3, 0x44, 0xc0], i * len);
    let f = 0;
    const per = this.layer2 ? 1152 / 44.1 : 24;
    const marks = input.sentences.map((s, i) => ({ id: s.id, startMs: f * per, endMs: (f += frames[i]!) * per }));
    return { mp3, marks, charsBilled: input.sentences.reduce((n, s) => n + s.spoken.length, 0) };
  }
}

const env = (over: Partial<Env> = {}) => ({ LISTEN_RECORDER_ENABLED: false, LISTEN_DAILY_CHARS_STANDARD: 1_000_000, LISTEN_MAX_SECTION_CHARS: 20_000, ...over }) as Env;
const topics = { document: async () => doc } as unknown as Topics;
const scripts = new Scripts(topics, { heldVideos: async () => [] } as never);
function setup(o: { voice?: FakeVoice | null; env?: Partial<Env>; build?: ListenScriptService } = {}) {
  const store = new FakeStore();
  store.todo = [{ topicId: 't1', versionId: 'v1', slug: doc.topic.slug, signedOffAt: T0, republish: false, stale: false }];
  const bucket = new Bucket();
  const voice = o.voice === undefined ? new FakeVoice() : o.voice;
  const rec = new ListenRecorder(store, topics, o.build ?? scripts, { standard: voice, teacher: null }, env(o.env), bucket);
  return { store, bucket, voice: voice!, rec };
}

describe('ListenRecorder: a published note is recorded section by section', () => {
  it('builds the script, queues its files in note order, and records each: whole files in the bucket, a time for every sentence', async () => {
    const { store, bucket, rec } = setup();
    const r = await rec.tick(T0);
    expect(r).toMatchObject({ scripts: 1, scriptFailures: 0, recorded: store.rows.size, retried: 0, failed: 0, stopped: null });
    expect(store.scripts.get('v1')!.priority).toBe(1); // signed off just now: new
    const order = [...store.rows.values()].sort((a, b) => a.order - b.order).map((x) => x.kind);
    expect(order[0]).toBe('phrases');
    expect(order.lastIndexOf('section')).toBeLessThan(order.indexOf('question'));
    for (const row of store.rows.values()) {
      expect(row.status).toBe('ready');
      const file = bucket.objects.get(row.done!.objectKey)!;
      expect([file.contentType, readMp3(file.bytes).durationMs]).toEqual(['audio/mpeg', row.done!.durationMs]);
      for (const s of row.input.sentences) expect(row.done!.timings[s.id]).toBeDefined();
    }
    // Once a file is whole its chunks go: only the files are left.
    expect([...bucket.objects.keys()].every((k) => /^listen\/[0-9a-f]{64}\/t\d+\.mp3$/.test(k))).toBe(true);
    // Each file is its claim's own (review M2), and every paid call is in the spend record (M1).
    expect([...store.rows.values()].every((x) => x.done!.objectKey.startsWith(`listen/${x.key}/`))).toBe(true);
    expect(await store.spentToday('standard')).toBe([...store.rows.values()].reduce((n, x) => n + x.done!.charsBilled, 0));
  });

  it('joins chunks frame by frame: the times of a later chunk start where the earlier chunks end', async () => {
    const voice = new FakeVoice({ chars: 300, bytes: 600 });
    const { store, rec } = setup({ voice });
    await rec.tick(T0);
    const big = store.byKind('section').sort((a, b) => b.input.sentences.length - a.input.sentences.length)[0]!;
    const ids = big.input.sentences.map((s) => s.id);
    const times = ids.map((id) => big.done!.timings[id]!);
    expect(voice.calls.length).toBeGreaterThan(store.rows.size); // some files took more than one call
    for (let i = 1; i < times.length; i++) expect(times[i]![0]).toBe(times[i - 1]![1]); // no gap, no overlap across chunks
    expect(times.at(-1)![1]).toBe(big.done!.durationMs);
    // Each call after the first in a file is told what was said just before it.
    expect(voice.calls.some((c) => c.previous !== undefined)).toBe(true);
  });

  it('cuts calls by the voice’s own byte measure when it has one (Google’s escaped SSML and marks)', async () => {
    const voice = Object.assign(new FakeVoice({ chars: 100_000, bytes: 600 }), { inputBytes: (spoken: string) => spoken.length * 3 + 21 });
    const { store, rec } = setup({ voice });
    await rec.tick(T0);
    for (const c of voice.calls) expect(c.sentences.length === 1 || c.sentences.reduce((n, x) => n + voice.inputBytes(x.spoken), 0) <= 600).toBe(true);
    expect(voice.calls.length).toBeGreaterThan(store.rows.size);
  });

  it('retries a vendor outage with backoff, reusing the chunks already paid for; after 8 tries the row fails', async () => {
    const voice = new FakeVoice({ chars: 300, bytes: 600 });
    const { store, rec } = setup({ voice });
    // The first file's second call fails once.
    let failedOnce = false;
    voice.fail = (input) => (!failedOnce && input.previous !== undefined ? ((failedOnce = true), new VoiceFailure('VOICE_UNAVAILABLE', '503')) : null);
    const r1 = await rec.tick(T0);
    expect(r1.retried).toBe(1);
    const row = [...store.rows.values()].find((x) => x.status === 'pending')!;
    expect([row.attempts, row.lastError]).toEqual([1, 'VOICE_UNAVAILABLE']);
    // One minute after the failure; the tick's clock runs on from T0 by the real time spent inside it.
    expect(row.nextTryAt.getTime() - at(1).getTime()).toBeGreaterThanOrEqual(0);
    expect(row.nextTryAt.getTime() - at(1).getTime()).toBeLessThan(1_000);
    const before = voice.calls.length;
    await rec.tick(at(1.1)); // a little after the retry time, which runs on by the real time the first tick took
    expect(row.status).toBe('ready');
    // The retry paid only for what failed: the earlier chunk of that file came from the cache.
    const chunksOfRow = voice.calls.slice(before);
    expect(chunksOfRow.every((c) => c.previous !== undefined)).toBe(true);

    const { store: s2, rec: rec2, voice: v2 } = setup();
    v2.fail = () => new VoiceFailure('VOICE_RATE_LIMITED', '429');
    let t = 0;
    for (let i = 0; i < 8; i++) await rec2.tick(at((t += 61)));
    expect([...s2.rows.values()].every((x) => x.status === 'failed' && x.attempts === 8 && x.lastError === 'VOICE_RATE_LIMITED')).toBe(true);
  });

  it('a refused text, mixed formats, or a file over the size limit fail at once; the rest of the note records', async () => {
    const { store, rec, voice } = setup();
    voice.fail = (input) => (input.sentences.some((s) => s.id === 'stem') ? new VoiceFailure('VOICE_TEXT_REFUSED', 'too long', 'stem') : null);
    await rec.tick(T0);
    expect(store.byKind('question').every((x) => x.status === 'failed' && x.lastError === 'VOICE_TEXT_REFUSED' && x.lastErrorItem === 'stem' && x.attempts === 1)).toBe(true);
    expect(store.byKind('section').every((x) => x.status === 'ready')).toBe(true);

    const mixed = setup({ voice: new FakeVoice({ chars: 300, bytes: 600 }) });
    mixed.voice.fail = (_, n) => ((mixed.voice.layer2 = n % 2 === 0), null);
    await mixed.rec.tick(T0);
    expect([...mixed.store.rows.values()].some((x) => x.status === 'failed' && x.lastError === 'LISTEN_MP3_MIXED')).toBe(true);

    const small = setup({ env: { LISTEN_MAX_SECTION_CHARS: 1000 } });
    await small.rec.tick(T0);
    expect(small.store.byKind('section').filter((x) => x.status === 'failed').every((x) => x.lastError === 'LISTEN_SECTION_TOO_LONG')).toBe(true);
    expect(small.store.byKind('section').some((x) => x.status === 'failed')).toBe(true);
  });

  it('a refused key or quota pauses the voice for an hour and marks nothing; then it goes on', async () => {
    const { store, rec, voice } = setup();
    voice.fail = () => new VoiceFailure('VOICE_REJECTED', '401');
    expect((await rec.tick(T0)).stopped).toBe('paused');
    expect([...store.rows.values()].every((x) => x.status === 'pending' && x.attempts === 0 && x.lastError === null)).toBe(true);
    expect(rec.pausedUntil('standard', at(1))).toEqual(at(60));
    voice.fail = () => null;
    expect((await rec.tick(at(30))).stopped).toBe('paused');
    expect((await rec.tick(at(61))).recorded).toBe(store.rows.size);
  });

  it('stops at the day’s budget, at its time box, and when no voice is bound (the script is still built)', async () => {
    const tight = setup({ env: { LISTEN_DAILY_CHARS_STANDARD: 1500 } });
    const r = await tight.rec.tick(T0);
    expect(r.stopped).toBe('budget');
    expect(r.recorded).toBeGreaterThan(0);
    expect(await tight.store.spentToday('standard')).toBeLessThanOrEqual(1500);

    const boxed = setup();
    boxed.rec.timeBoxMs = 0;
    expect(await boxed.rec.tick(T0)).toMatchObject({ scripts: 1, recorded: 0, stopped: 'time' });

    const mute = setup({ voice: null });
    expect(await mute.rec.tick(T0)).toMatchObject({ scripts: 1, stopped: 'no-voice' });
    expect([mute.store.scripts.get('v1')!.voice, mute.store.rows.size]).toEqual([null, 0]);
  });

  it('a result that comes back after its lease was reclaimed is dropped (lease lost)', async () => {
    const { store, rec, voice } = setup();
    voice.fail = (input) => {
      // While this call runs, the lease lapses and another recorder claims the row.
      const row = [...store.rows.values()].find((x) => x.status === 'recording')!;
      if (input.sentences[0]!.id === row.input.sentences[0]!.id && row.kind === 'phrases') row.leaseToken = 'someone-else';
      return null;
    };
    const r = await rec.tick(T0);
    expect(r.lost).toBe(1);
    expect(store.byKind('phrases')[0]!.status).toBe('recording');
    expect(LEASE_MS).toBe(600_000);
  });

  it('a build that throws is recorded and never stops the tick; nudge never throws', async () => {
    const broken = { build: async () => { throw new Error('boom'); } } as unknown as ListenScriptService;
    const { store, rec } = setup({ build: broken });
    expect(await rec.tick(T0)).toMatchObject({ scripts: 0, scriptFailures: 1 });
    expect(store.failures).toEqual(['v1:LISTEN_SCRIPT_FAILED']);

    const failing = setup({ env: { LISTEN_RECORDER_ENABLED: true } });
    failing.store.unscripted = () => Promise.reject(new Error('db down'));
    const spy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    expect(() => failing.rec.nudge()).not.toThrow();
    await failing.rec.onApplicationShutdown();
    expect(spy.mock.calls.some((c) => String(c[0]).includes('LISTEN_TICK_FAILED'))).toBe(true);
    spy.mockRestore();
  });

  it('sweeps on the first of the month: rows no live note uses go, with their files and left-behind chunks', async () => {
    const { rec, bucket } = setup();
    await bucket.put('listen/old.mp3', new Uint8Array([1]), 'audio/mpeg');
    await bucket.put('listen/chunks/gone.mp3', new Uint8Array([1]), 'audio/mpeg');
    expect(await rec.sweep(T0)).toEqual({ rows: 1, deleted: 2 });
    expect(bucket.objects.size).toBe(0);
  });

  it('a failed attempt’s paid chunks count toward the day’s budget, and a retry reads them from the cache for free (M1)', async () => {
    const voice = new FakeVoice({ chars: 300, bytes: 600 });
    const { store, rec } = setup({ voice });
    let failedOnce = false;
    voice.fail = (input) => (!failedOnce && input.previous !== undefined ? ((failedOnce = true), new VoiceFailure('VOICE_UNAVAILABLE', '503')) : null);
    await rec.tick(T0);
    const row = [...store.rows.values()].find((x) => x.status === 'pending')!;
    const paidBeforeRetry = store.spent.filter((s) => s.key === row.key).reduce((n, s) => n + s.chars, 0);
    expect(paidBeforeRetry).toBeGreaterThan(0); // the first chunk was billed although the row failed
    await rec.tick(at(1.1));
    expect(row.status).toBe('ready');
    const paid = store.spent.filter((s) => s.key === row.key).reduce((n, s) => n + s.chars, 0);
    expect(paid).toBe(paidBeforeRetry + row.done!.charsBilled);
  });

  it('a paid answer that lost its marks is still in the spend record, on every try, and the row is retried (PR 190 M1)', async () => {
    const { store, rec, voice } = setup();
    const lostMarks = () => new VoiceFailure('VOICE_UNAVAILABLE', 'google tts answered without the marks of s0', undefined, { charsBilled: 77, status: 200 });
    let tries = 0; // the first call (the phrases file) loses its marks on its first two tries
    voice.fail = (input) => (input.sentences[0]!.id === voice.calls[0]!.sentences[0]!.id && ++tries <= 2 ? lostMarks() : null);
    await rec.tick(T0);
    const row = [...store.rows.values()].find((x) => x.status === 'pending')!;
    expect([row.lastError, store.spent.filter((s) => s.key === row.key).map((s) => s.chars)]).toEqual(['VOICE_UNAVAILABLE', [77]]);
    await rec.tick(at(1.1)); // the first retry loses its marks again, and is counted again
    expect(store.spent.filter((s) => s.key === row.key).map((s) => s.chars)).toEqual([77, 77]);
    await rec.tick(at(4));
    expect(row.status).toBe('ready');
    expect(store.spent.filter((s) => s.key === row.key).reduce((n, s) => n + s.chars, 0)).toBe(154 + row.done!.charsBilled);
  });

  it('a paused voice logs why (status and reason), never the key or the text (PR 190 L2)', async () => {
    const { rec, voice } = setup();
    voice.fail = () => new VoiceFailure('VOICE_REJECTED', 'google tts answered 403 PERMISSION_DENIED', undefined, { status: 403, reason: 'SERVICE_DISABLED' });
    const spy = vi.spyOn(process.stderr, 'write').mockImplementation(() => true);
    const out = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    await rec.tick(T0);
    const line = [...spy.mock.calls, ...out.mock.calls].map((c) => String(c[0])).find((l) => l.includes('LISTEN_VOICE_PAUSED'))!;
    [spy, out].forEach((m) => m.mockRestore());
    expect(line).toContain('"status":403');
    expect(line).toContain('"reason":"SERVICE_DISABLED"');
    expect(line).not.toMatch(/Rex|ketoacidosis/i);
  });

  it('a recorder whose lease is gone before the put writes no file; one that loses it at finish deletes its own (M2)', async () => {
    const { store, rec, bucket } = setup();
    store.holds = async () => false;
    const r = await rec.tick(T0);
    expect(r.lost).toBe(store.rows.size);
    expect([...bucket.objects.keys()].filter((k) => !k.startsWith('listen/chunks/'))).toEqual([]);

    const late = setup();
    late.store.finish = async () => ({ won: false, replaced: null });
    await late.rec.tick(T0);
    expect([...late.bucket.objects.keys()].filter((k) => !k.startsWith('listen/chunks/'))).toEqual([]);
  });

  it('a row recorded again replaces its file and deletes the one it replaced', async () => {
    const { store, rec, bucket } = setup();
    await rec.tick(T0);
    const row = store.byKind('section')[0]!;
    const first = row.done!.objectKey;
    Object.assign(row, { status: 'pending', nextTryAt: T0 });
    await rec.tick(at(1));
    expect(row.done!.objectKey).not.toBe(first);
    expect([bucket.objects.has(first), bucket.objects.has(row.done!.objectKey)]).toEqual([false, true]);
  });

  it('a script built under older rules or lexicon is rebuilt at backfill priority (H1)', async () => {
    const { store, rec } = setup({ voice: null });
    await rec.tick(T0);
    const built = store.scripts.get('v1')!;
    store.scripts.set('v1', { ...built, stamp: { ...built.stamp, lexiconVersion: built.stamp.lexiconVersion - 1 } });
    expect((await rec.tick(at(1))).scripts).toBe(1);
    expect(store.scripts.get('v1')!).toMatchObject({ stamp: built.stamp, priority: 2 });
    expect((await rec.tick(at(2))).scripts).toBe(0); // current now: never rebuilt again
  });
});
