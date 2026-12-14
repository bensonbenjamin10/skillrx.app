import { Inject, Injectable, type OnApplicationBootstrap, type OnApplicationShutdown } from '@nestjs/common';
import type { ListenVoice } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { log } from '../../../platform/log';
import { pgCode } from '../../../platform/pg-code';
import { runWithTrace } from '../../../platform/trace';
import { chunkSentences, plannedRecordings, type StoredListenScript } from '../domain/listen-recordings';
import { joinMp3, Mp3Error } from '../domain/mp3';
import { type ClaimedRow, LISTEN_MAX_ATTEMPTS, LISTEN_STORE, type ListenStore, type QueuedVoice, type Unscripted } from '../repository/listen';
import { TOPICS, type Topics } from '../repository/topics';
import { LISTEN_BUILD_STAMP, LISTEN_LEXICON_HASH, ListenScriptService, sha256 } from './listen-script.service';
import { OBJECT_STORE, type ObjectStore, StorageFailure } from './media-ports';
import { type Synthesis, type Voice, VoiceFailure, VOICES, type Voices } from './voice-ports';

export const LISTEN_TICK_MS = 60_000;
const FIRST_TICK_MS = 15_000;
/** A claimed row's lease; a row always ends before it (ROW_CAP_MS), so only a crash or a deploy lets one lapse. */
export const LEASE_MS = 10 * 60_000;
const ROW_CAP_MS = 8 * 60_000;
/** A tick keeps claiming rows until this has passed or nothing is claimable (v2 H2). */
export const TICK_BOX_MS = 4 * 60_000;
const BACKFILL_PER_TICK = 5;
const QUEUE_PER_TICK = 20;
/** A voice whose vendor refused our key or quota waits this long before it is asked again. */
const PAUSE_MS = 60 * 60_000;
/** A note signed off this recently is new (priority 1); older ones are backfill (2). A republish is 0. */
const NEW_WINDOW_MS = 60 * 60_000;

export interface ListenTickResult {
  scripts: number;
  scriptFailures: number;
  queued: number;
  recorded: number;
  retried: number;
  failed: number;
  lost: number;
  /** Why recording stopped before nothing was left: the time box, the day's budget, a paused voice, or no voice bound. */
  stopped: 'time' | 'budget' | 'paused' | 'no-voice' | 'busy' | null;
}

/** Our own refusal of a row: recorded as failed at once, never retried. */
class Refused extends Error {
  constructor(
    readonly code: string,
    readonly item: string | null = null,
  ) {
    super(code);
  }
}

const chunkKey = (voiceKey: string, sentences: ReadonlyArray<{ id: string; spoken: string }>, previous?: string, next?: string) =>
  `listen/chunks/${sha256(JSON.stringify([voiceKey, sentences.map((s) => [s.id, s.spoken]), previous ?? null, next ?? null]))}`;
const utcDay = (d: Date) => d.toISOString().slice(0, 10);

/**
 * Listen's recorder (R1-25 P2a, ADR-0028), in process like the search indexer (ADR-0006, ADR-0014): every minute and
 * right after a publish. Each tick builds the script of live versions that have none (the only writer: nothing is
 * written in the publish transaction, so a publish never fails because of Listen), queues their files in each bound
 * voice, then records rows one at a time: claimed on a lease in a short transaction, the voice and the bucket called
 * outside any transaction, and marked ready only while the lease holds. A crashed row's lease lapses and the next tick
 * (here or on another replica) claims it again. The tick stops claiming after its time box.
 */
@Injectable()
export class ListenRecorder implements OnApplicationBootstrap, OnApplicationShutdown {
  /** Tests shorten it. */
  timeBoxMs = TICK_BOX_MS;
  private first: NodeJS.Timeout | null = null;
  private timer: NodeJS.Timeout | null = null;
  private running: Promise<unknown> | null = null;
  private again = false;
  private busy = false;
  private readonly paused = new Map<ListenVoice, number>();
  /** Codes logged once a day (the budget) or once a month (the sweep). */
  private budgetLogged = '';
  private sweptMonth = '';

  constructor(
    @Inject(LISTEN_STORE) private readonly store: ListenStore,
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(ListenScriptService) private readonly scripts: ListenScriptService,
    @Inject(VOICES) private readonly voices: Voices,
    @Inject(ENV) private readonly env: Env,
    @Inject(OBJECT_STORE) private readonly objects: ObjectStore | null,
  ) {}

  /** The Standard voice, when one is bound and there is a bucket to keep its files. */
  standard(): Voice | null {
    return this.objects ? this.voices.standard : null;
  }

  /** When a voice paused after a refusal of our key or quota is asked again; null when it is not paused. */
  pausedUntil(voice: ListenVoice, now: Date): Date | null {
    const until = this.paused.get(voice) ?? 0;
    return until > now.getTime() ? new Date(until) : null;
  }

  onApplicationBootstrap(): void {
    if (!this.env.LISTEN_RECORDER_ENABLED) return;
    this.first = setTimeout(() => {
      this.first = null;
      this.nudge();
    }, FIRST_TICK_MS);
    this.first.unref();
    this.timer = setInterval(() => this.nudge(), LISTEN_TICK_MS);
    this.timer.unref();
  }

  /** Runs a tick now, or right after the running one. Synchronous and never throws: a publish calls it after its commit. */
  nudge(): void {
    if (!this.env.LISTEN_RECORDER_ENABLED) return;
    if (this.running) {
      this.again = true;
      return;
    }
    this.running = runWithTrace('listen-record', () =>
      this.tick(new Date())
        .catch((e: unknown) => log.error('LISTEN_TICK_FAILED', 'a Listen tick failed; the next one goes on', { pgCode: pgCode(e), error: e instanceof Error ? e.name : 'unknown' }))
        .finally(() => {
          this.running = null;
          if (this.again) {
            this.again = false;
            this.nudge();
          }
        }),
    );
  }

  /** One tick: scripts, queueing, the monthly sweep, then recording until the time box. One at a time in this process. */
  async tick(now: Date): Promise<ListenTickResult> {
    const result: ListenTickResult = { scripts: 0, scriptFailures: 0, queued: 0, recorded: 0, retried: 0, failed: 0, lost: 0, stopped: null };
    if (this.busy) return { ...result, stopped: 'busy' };
    this.busy = true;
    try {
      // One note that cannot be built or written is logged and passed over: it never stops the others, or recording.
      for (const u of await this.store.unscripted(BACKFILL_PER_TICK, LISTEN_BUILD_STAMP)) {
        const built = await this.buildScript(u, now).catch((e: unknown) => {
          log.warn('LISTEN_SCRIPT_WRITE_FAILED', 'a live note’s listen script could not be written; it is tried again next tick', { slug: u.slug, pgCode: pgCode(e) });
          return false;
        });
        if (built) result.scripts++;
        else result.scriptFailures++;
      }
      result.queued = await this.queueVoiceChanges(now);
      if (now.getUTCDate() === 1 && this.sweptMonth !== utcDay(now).slice(0, 7)) {
        this.sweptMonth = utcDay(now).slice(0, 7);
        await this.sweep(now);
      }
      const voice = this.standard();
      if (!voice) return { ...result, stopped: 'no-voice' };
      return await this.recordAll('standard', voice, now, result);
    } finally {
      this.busy = false;
    }
  }

  /** Builds and stores one version's script and queues its files; a build that throws is recorded, never fatal. */
  private async buildScript(u: Unscripted, now: Date): Promise<boolean> {
    const doc = await this.topics.document(u.versionId);
    let script: StoredListenScript;
    try {
      if (!doc) throw new Error('no document');
      script = { ...(await this.scripts.build(doc)), served: doc.topic.segments.map((s) => s.segment) };
    } catch (e) {
      log.warn('LISTEN_SCRIPT_FAILED', 'a live note’s listen script could not be built; it is tried again next tick, three times in all', { slug: u.slug, error: e instanceof Error ? e.name : 'unknown' });
      await this.store.scriptFailed({ topicId: u.topicId, versionId: u.versionId, stamp: LISTEN_BUILD_STAMP, lexiconHash: LISTEN_LEXICON_HASH, code: 'LISTEN_SCRIPT_FAILED' }, now);
      return false;
    }
    // A script rebuilt under newer rules or lexicon is backfill: only sections whose spoken words changed get new keys.
    const priority = u.stale ? 2 : u.republish ? 0 : now.getTime() - u.signedOffAt.getTime() < NEW_WINDOW_MS ? 1 : 2;
    const voice = this.standard();
    const wrote = await this.store.writeScript(
      { topicId: u.topicId, versionId: u.versionId, stamp: LISTEN_BUILD_STAMP, lexiconHash: LISTEN_LEXICON_HASH, script, chars: script.chars, voice: voice ? this.queued(voice, script) : null, priority },
      now,
    );
    if (wrote) log.info('LISTEN_SCRIPT_BUILT', `topic ${u.slug}`, { sections: script.sections.length, chars: script.chars, priority, queued: voice !== null, rebuilt: u.stale });
    return true;
  }

  private queued(voice: Voice, script: StoredListenScript): QueuedVoice {
    const key = voice.key(null);
    return { voice: 'standard', key, rows: plannedRecordings(script, key, sha256), maxChars: this.env.LISTEN_MAX_SECTION_CHARS };
  }

  /** Live scripts built with no voice bound, under another voice key, or missing a row, get their files in the voice bound now. */
  private async queueVoiceChanges(now: Date): Promise<number> {
    const voice = this.standard();
    if (!voice) return 0;
    const todo = await this.store.unqueued(voice.key(null), QUEUE_PER_TICK);
    for (const t of todo) await this.store.queue(t.versionId, this.queued(voice, t.script), 2, now);
    return todo.length;
  }

  private async recordAll(name: ListenVoice, voice: Voice, start: Date, result: ListenTickResult): Promise<ListenTickResult> {
    const t0 = performance.now();
    const budget = this.env.LISTEN_DAILY_CHARS_STANDARD;
    for (;;) {
      const elapsed = performance.now() - t0;
      if (elapsed >= this.timeBoxMs) return { ...result, stopped: 'time' };
      const now = new Date(start.getTime() + elapsed);
      if (this.pausedUntil(name, now)) return { ...result, stopped: 'paused' };
      const row = await this.store.claim(name, budget, LEASE_MS, now);
      if (row === null) return result;
      if (row === 'budget') {
        if (this.budgetLogged !== `${name}:${utcDay(now)}`) log.warn('LISTEN_BUDGET_REACHED', 'today’s recording budget is spent; the rest waits for tomorrow (UTC)', { voice: name, budget });
        this.budgetLogged = `${name}:${utcDay(now)}`;
        return { ...result, stopped: 'budget' };
      }
      const outcome = await this.recordRow(row, name, voice, now);
      if (outcome === 'paused') return { ...result, stopped: 'paused' };
      result[outcome]++;
    }
  }

  /** Records one claimed row. Every vendor and bucket call is outside any transaction and under the row's time cap. */
  private async recordRow(row: ClaimedRow, name: ListenVoice, voice: Voice, now: Date): Promise<'recorded' | 'retried' | 'failed' | 'lost' | 'paused'> {
    const signal = AbortSignal.timeout(ROW_CAP_MS);
    // The recorder's clock (the one its lease is judged by): the claim's time plus the time spent since.
    const began = performance.now();
    const clock = () => new Date(now.getTime() + (performance.now() - began));
    const made: string[] = [];
    try {
      const said = row.input.sentences;
      if (said.reduce((n, s) => n + s.spoken.length, 0) > this.env.LISTEN_MAX_SECTION_CHARS) throw new Refused('LISTEN_SECTION_TOO_LONG');
      const chunks = chunkSentences(said, voice.maxChunk, voice.inputBytes);
      const parts: Array<Synthesis & { key: string }> = [];
      for (let k = 0; k < chunks.length; k++) {
        const previous = chunks[k - 1]?.at(-1)?.spoken;
        const next = chunks[k + 1]?.[0]?.spoken;
        parts.push(await this.chunk(voice, row, name, chunks[k]!, previous, next, signal, clock));
        made.push(parts[k]!.key);
      }
      const joined = joinMp3(parts.map((p) => p.mp3));
      const timings: Record<string, [number, number]> = {};
      parts.forEach((p, k) => {
        for (const m of p.marks) timings[m.id] = [Math.round(joined.startsMs[k]! + m.startMs), Math.round(joined.startsMs[k]! + m.endMs)];
      });
      const missing = said.find((s) => !timings[s.id]);
      if (missing) throw new Refused('LISTEN_MARKS_MISSING', missing.id);
      if (signal.aborted) throw new VoiceFailure('VOICE_UNAVAILABLE', 'the row ran past its time cap');
      // Each claim writes its own file (review M2): vendor speech is not byte-for-byte repeatable, so a late writer must
      // never overwrite the file whose sizes and times the row holds.
      const objectKey = `listen/${row.key}/${row.leaseToken}.mp3`;
      if (!(await this.store.holds(row.key, row.leaseToken, clock()))) return this.lost(row);
      await this.objects!.put(objectKey, joined.bytes, 'audio/mpeg');
      const done = { objectKey, bytes: joined.bytes.length, durationMs: Math.round(joined.durationMs), timings, charsBilled: parts.reduce((n, p) => n + p.charsBilled, 0) };
      const finished = await this.store.finish(row.key, row.leaseToken, done, now);
      if (!finished.won) {
        await this.objects!.delete(objectKey).catch(() => undefined);
        return this.lost(row);
      }
      if (finished.replaced) await this.objects!.delete(finished.replaced).catch(() => undefined);
      log.info('LISTEN_RECORDED', `${row.kind} recorded`, { key: row.key, voice: name, durationMs: done.durationMs, chunks: chunks.length, charsBilled: done.charsBilled });
      // The chunks only spare a second payment on a retry; once the file is whole they go.
      for (const k of made) await Promise.all([this.objects!.delete(`${k}.mp3`), this.objects!.delete(`${k}.json`)]).catch(() => undefined);
      return 'recorded';
    } catch (e) {
      return this.failed(row, name, e, now);
    }
  }

  private lost(row: ClaimedRow): 'lost' {
    log.warn('LISTEN_LEASE_LOST', 'a recording finished after its lease was reclaimed; this result is dropped', { key: row.key });
    return 'lost';
  }

  /** One call's audio, from the chunk cache when an earlier try already paid for it; a paid call is recorded at once (M1). */
  private async chunk(voice: Voice, row: ClaimedRow, name: ListenVoice, sentences: ReadonlyArray<{ id: string; spoken: string }>, previous: string | undefined, next: string | undefined, signal: AbortSignal, clock: () => Date) {
    const key = chunkKey(row.voiceKey, sentences, previous, next);
    const [mp3, meta] = await Promise.all([this.objects!.get(`${key}.mp3`), this.objects!.get(`${key}.json`)]);
    if (mp3 && meta) return { key, mp3: mp3.bytes, marks: JSON.parse(new TextDecoder().decode(meta.bytes)) as Synthesis['marks'], charsBilled: 0 };
    const said = await voice.synthesize({ voiceRef: null, sentences, previous, next, signal }).catch(async (e: unknown) => {
      // A call that answered but could not be used (a 200 that lost marks) was still billed: record it, then fail (PR 190 M1).
      const chars = e instanceof VoiceFailure ? e.detail.charsBilled : undefined;
      if (chars) await this.store.spend({ voice: name, key: row.key, chunkKey: key, chars }, clock());
      throw e;
    });
    await this.store.spend({ voice: name, key: row.key, chunkKey: key, chars: said.charsBilled }, clock());
    await this.objects!.put(`${key}.mp3`, said.mp3, 'audio/mpeg');
    await this.objects!.put(`${key}.json`, new TextEncoder().encode(JSON.stringify(said.marks)), 'application/json');
    return { key, ...said };
  }

  private async failed(row: ClaimedRow, name: ListenVoice, e: unknown, now: Date): Promise<'retried' | 'failed' | 'lost' | 'paused'> {
    if (e instanceof VoiceFailure && e.code === 'VOICE_REJECTED') {
      // One bad key never fails every note: the voice pauses, the row goes back untouched.
      await this.store.release(row.key, row.leaseToken);
      this.paused.set(name, now.getTime() + PAUSE_MS);
      // Why it paused (PR 190 L2): the vendor's status and machine reason, never the key, the text or its message.
      log.warn('LISTEN_VOICE_PAUSED', 'the voice refused our key or quota; recording in it waits an hour', { voice: name, status: e.detail.status ?? null, reason: e.detail.reason ?? null });
      return 'paused';
    }
    const permanent = e instanceof Refused || (e instanceof VoiceFailure && e.code === 'VOICE_TEXT_REFUSED') || (e instanceof Mp3Error && e.code === 'LISTEN_MP3_MIXED');
    const code = e instanceof Refused || e instanceof VoiceFailure || e instanceof StorageFailure || e instanceof Mp3Error ? e.code : 'LISTEN_RECORD_ERROR';
    const item = e instanceof Refused ? e.item : e instanceof VoiceFailure ? (e.item ?? null) : null;
    const giveUp = permanent || row.attempts >= LISTEN_MAX_ATTEMPTS;
    const retryAt = giveUp ? null : new Date(now.getTime() + Math.min(2 ** (row.attempts - 1), 60) * 60_000);
    if (!(await this.store.fail(row.key, row.leaseToken, code, item, retryAt))) return 'lost';
    if (giveUp) log.warn('LISTEN_RECORD_FAILED', 'a recording failed; the rest of the note plays without it', { key: row.key, code, attempts: row.attempts });
    else log.info('LISTEN_RECORD_RETRY', 'a recording will be tried again', { key: row.key, code, attempts: row.attempts, retryAt: retryAt!.toISOString() });
    return giveUp ? 'failed' : 'retried';
  }

  /** Deletes recordings no live, last-scripted or last-withdrawn version uses, their files and left-behind chunks (v2 L4). Monthly; tests call it. */
  async sweep(now: Date): Promise<{ rows: number; deleted: number }> {
    const { rows, objects } = await this.store.sweep(now);
    let deleted = 0;
    for (const k of objects) {
      try {
        await this.objects?.delete(k);
        deleted++;
      } catch (e) {
        log.warn('LISTEN_SWEEP_DELETE_FAILED', 'a swept recording’s file could not be deleted', { key: k, code: e instanceof StorageFailure ? e.code : 'unknown' });
      }
    }
    log.info('LISTEN_SWEEP_DONE', 'swept recordings no live note uses, and left-behind chunks', { rows, deleted });
    return { rows, deleted };
  }

  async onApplicationShutdown(): Promise<void> {
    if (this.first) clearTimeout(this.first);
    if (this.timer) clearInterval(this.timer);
    this.first = this.timer = null;
    this.again = false;
    await this.running;
  }
}
