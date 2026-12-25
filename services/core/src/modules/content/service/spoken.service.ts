import { Inject, Injectable } from '@nestjs/common';
import { MEDIA_PASS_PARAM } from '@skillrx/contracts';
import { z } from 'zod';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { currentTraceId, runWithTrace } from '../../../platform/trace';
import { LISTEN_LEXICON, speak } from '../domain/listen-lexicon';
import { chunkSentences } from '../domain/listen-recordings';
import { joinMp3 } from '../domain/mp3';
import { LISTEN_STORE, type ListenStore } from '../repository/listen';
import { LISTEN_LINK_SECONDS } from './listen.service';
import { ListenRecorder } from './listen-recorder.service';
import { sha256 } from './listen-script.service';
import { OBJECT_STORE, type ObjectStore } from './media-ports';
import { VoiceFailure } from './voice-ports';

/** A few lines said one after another in one file: when each starts, and how long the file is. */
export interface Spoken {
  /** Of the file's own bytes: a voice never says a line twice alike, so times belong to one recording only. */
  key: string;
  startsMs: number[];
  totalMs: number;
}

const HEX = /^[0-9a-f]{64}$/;
const RECORD_MS = 90_000;
/** A line that could not be recorded is not tried again sooner than this. */
const AGAIN_MS = 10 * 60_000;
/** A page waits this long for the bucket, no longer; what is not there is not asked for again sooner than `MISSED_MS`. */
const WAIT_MS = 300;
const MISSED_MS = 30_000;
const KEPT_MAX = 500;
const file = (key: string, kind: 'mp3' | 'json') => `spoken/${key}.${kind}`;
const Facts = z.object({ key: z.string().regex(HEX), startsMs: z.array(z.number()), totalMs: z.number() });

/**
 * Short lines in Rx's voice for another context (an update's film, ADR-0041), beside Listen's notes: the same voice,
 * the same way of saying units and the same day's budget. What is said and by whom names the facts (`.json`), so the
 * same lines are recorded once (two servers at the same moment may each pay); the facts name the sound by its own bytes.
 * Nothing but the bucket keeps them. Nobody waits for a recording: `of` answers with it or with null, and records it meanwhile.
 */
@Injectable()
export class SpokenService {
  private readonly kept = new Map<string, Spoken>();
  private readonly missed = new Map<string, number>();
  private readonly tried = new Map<string, number>();
  private readonly running = new Map<string, Promise<Spoken | null>>();

  constructor(
    @Inject(ListenRecorder) private readonly recorder: ListenRecorder,
    @Inject(LISTEN_STORE) private readonly store: ListenStore,
    @Inject(ENV) private readonly env: Env,
    @Inject(OBJECT_STORE) private readonly objects: ObjectStore | null,
  ) {}

  /** The recording of these lines when there is one already; otherwise null, and it is made for the next time. */
  async of(lines: readonly string[]): Promise<Spoken | null> {
    const plan = this.plan(lines);
    if (!plan) return null;
    const known = this.kept.get(plan.key);
    if (known) return known;
    if (Date.now() - (this.missed.get(plan.key) ?? -Infinity) < MISSED_MS) return null;
    const looked = this.read(plan.key).then((found) => {
      if (!found) {
        if (this.missed.size >= KEPT_MAX) this.missed.clear();
        this.missed.set(plan.key, Date.now());
        void this.record(plan);
      }
      return found;
    });
    let timer: NodeJS.Timeout | undefined;
    const late = new Promise<null>((done) => (timer = setTimeout(() => done(null), WAIT_MS)));
    return Promise.race([looked, late]).finally(() => clearTimeout(timer));
  }

  /** Records them now and waits (a draft's film, before a doctor is asked to hear it; tests). Null: it could not be. */
  async make(lines: readonly string[]): Promise<Spoken | null> {
    const plan = this.plan(lines);
    return plan ? (this.kept.get(plan.key) ?? (await this.read(plan.key)) ?? this.record(plan)) : null;
  }

  /** Where the file is served from, the pass already checked: as Listen's (`ListenService.fileLocation`). */
  async fileLocation(key: string, pass: string): Promise<string> {
    if (!HEX.test(key)) throw new AppError('NOT_FOUND', 'No such recording.');
    const signed = this.objects ? await this.objects.signedGetUrl(file(key, 'mp3'), LISTEN_LINK_SECONDS) : null;
    if (signed) return signed;
    if (this.env.APP_ENV !== 'local') throw new AppError('DEPENDENCY_UNAVAILABLE', 'Recordings are not served from this server.');
    return `/media/spoken-local/${key}.mp3?${MEDIA_PASS_PARAM}=${encodeURIComponent(pass)}`;
  }

  /** The local byte route's file (APP_ENV=local only). */
  async localFile(key: string): Promise<Uint8Array> {
    const found = this.env.APP_ENV === 'local' && HEX.test(key) ? await this.objects?.get(file(key, 'mp3')) : null;
    if (!found) throw new AppError('NOT_FOUND', 'No such recording.');
    return found.bytes;
  }

  private plan(lines: readonly string[]) {
    const voice = this.recorder.standard();
    if (!voice || !this.objects || !lines.length) return null;
    const sentences = lines.map((l, i) => ({ id: `l${i}`, spoken: speak(l, LISTEN_LEXICON) }));
    return { voice, objects: this.objects, sentences, key: sha256(JSON.stringify(['spoken-1', voice.key(null), sentences.map((s) => s.spoken)])) };
  }

  private async read(key: string): Promise<Spoken | null> {
    try {
      const found = await this.objects?.get(file(key, 'json'));
      return found ? this.keep(key, Facts.parse(JSON.parse(new TextDecoder().decode(found.bytes)))) : null;
    } catch (e) {
      log.warn('SPOKEN_NOT_READ', 'a recording could not be looked up; it is taken as missing', { key, code: e instanceof Error ? e.name : 'unknown' });
      return null;
    }
  }

  private keep(key: string, s: Spoken): Spoken {
    if (this.kept.size >= KEPT_MAX) this.kept.delete(this.kept.keys().next().value!);
    this.kept.set(key, s);
    return s;
  }

  /** One recording of the same lines at a time in this process. Never throws. */
  private record(plan: NonNullable<ReturnType<SpokenService['plan']>>): Promise<Spoken | null> {
    const under = this.running.get(plan.key);
    if (under) return under;
    if (Date.now() - (this.tried.get(plan.key) ?? -Infinity) < AGAIN_MS) return Promise.resolve(null);
    if (this.tried.size >= KEPT_MAX) this.tried.clear();
    this.tried.set(plan.key, Date.now());
    const run = runWithTrace(currentTraceId(), () => this.say(plan))
      .catch((e: unknown) => {
        log.warn('SPOKEN_NOT_RECORDED', 'lines could not be recorded; they are tried again later', { key: plan.key, code: e instanceof VoiceFailure ? e.code : e instanceof Error ? e.name : 'unknown' });
        return null;
      })
      .finally(() => this.running.delete(plan.key));
    this.running.set(plan.key, run);
    return run;
  }

  private async say({ voice, objects, sentences, key }: NonNullable<ReturnType<SpokenService['plan']>>): Promise<Spoken | null> {
    const now = new Date();
    const chars = sentences.reduce((n, s) => n + s.spoken.length, 0);
    if (chars + (await this.store.spentToday('standard', now)) > this.env.LISTEN_DAILY_CHARS_STANDARD) {
      log.warn('SPOKEN_BUDGET_REACHED', 'today’s recording budget is spent; these lines wait', { key, chars });
      return null;
    }
    const signal = AbortSignal.timeout(RECORD_MS);
    // Listen's monthly sweep deletes `<chunkKey>.mp3` and `.json` of old spend: this name is no file, so ours stay.
    const spend = (n: number) => (n ? this.store.spend({ voice: 'standard', key, chunkKey: `spoken/${key}/whole`, chars: n }, now) : Promise.resolve());
    const parts = [];
    for (const chunk of chunkSentences(sentences, voice.maxChunk, voice.inputBytes)) {
      const said = await voice.synthesize({ voiceRef: null, sentences: chunk, signal }).catch(async (e: unknown) => {
        if (e instanceof VoiceFailure) await spend(e.detail.charsBilled ?? 0);
        throw e;
      });
      await spend(said.charsBilled);
      parts.push(said);
    }
    const joined = joinMp3(parts.map((p) => p.mp3));
    const at = new Map(parts.flatMap((p, k) => p.marks.map((m) => [m.id, Math.round(joined.startsMs[k]! + m.startMs)] as const)));
    const startsMs = sentences.map((s) => at.get(s.id));
    if (startsMs.some((x) => x === undefined)) throw new VoiceFailure('VOICE_UNAVAILABLE', 'the voice gave no time for a line');
    const facts = { key: sha256(joined.bytes), startsMs: startsMs as number[], totalMs: Math.round(joined.durationMs) };
    await objects.put(file(facts.key, 'mp3'), joined.bytes, 'audio/mpeg');
    // Last: the facts are what says that the file is whole.
    await objects.put(file(key, 'json'), new TextEncoder().encode(JSON.stringify(facts)), 'application/json');
    log.info('SPOKEN_RECORDED', 'lines recorded in Rx’s voice', { key, chars, durationMs: facts.totalMs });
    return this.keep(key, facts);
  }
}
