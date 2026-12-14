import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { type AdminMedia, hostRange, type ImportVideoBody, type ImportVideoPart, type PlayVideoBody, type VideoGrant, type VideoPart, videoManifest, videoPartManifest } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { type MediaRecord, transcriptKey } from '../domain/media';
import type { Actor } from '../domain/model';
import { MEDIA, type MediaLibrary } from '../repository/media';
import { TOPICS, type Topics } from '../repository/topics';
import { OBJECT_STORE, type ObjectStore } from './media-ports';
import { toAdminMedia } from './media.service';
import { validationFailed } from './issues';
import { clipName, partProblems, recutName } from './video-part';
import { VIDEO_HOSTS, type VideoHost, VideoHostFailure, type VideoHosts } from './video-ports';

/** The host's length and ours may differ by rounding; past this they are two different videos. */
const LENGTH_SLACK_SECONDS = 2;
/** Play grants per doctor in a window: generous for a reading session, low enough that a loop cannot spend a host's API limit. */
const GRANTS_PER_WINDOW = 60;
/** Posters are asked each time a note with videos opens (a topic has at most 3): far more room than plays. */
const POSTERS_PER_WINDOW = 300;
const GRANT_WINDOW_MS = 10 * 60 * 1000;

/**
 * Videos in the media library (ADR-0008 §4, D-33): import (an admin pins a host's video, its length and our reviewed
 * transcript under our id), play grants for signed-in doctors, and the transcript. Pictures are media.service.ts.
 */
@Injectable()
export class VideoService {
  constructor(
    @Inject(MEDIA) private readonly library: MediaLibrary,
    @Inject(OBJECT_STORE) private readonly store: ObjectStore | null,
    @Inject(VIDEO_HOSTS) private readonly hosts: VideoHosts,
    @Inject(TOPICS) private readonly topics: Topics,
  ) {}

  /** Recent grants per doctor (one process serves the API; a restart forgives). */
  private readonly grants = new Map<string, number[]>();
  private readonly posters = new Map<string, number[]>();

  /**
   * Imports a video under our id. The pin is a hash over host, reference, length and transcript, so the same import
   * again is a retry and answers the entry, and a changed transcript is a new entry under a new id.
   */
  async importVideo(id: string, body: ImportVideoBody, actor: Actor, now = new Date()): Promise<AdminMedia> {
    if (body.part) return this.importPart(id, body, body.part, actor, now);
    const store = this.store;
    if (!store) throw new AppError('DEPENDENCY_UNAVAILABLE', 'Media storage is not set up on this server (STORAGE_S3_*); transcripts are kept there.');
    const host = this.host(body.provider);
    const ref = body.ref!;
    const transcript = Buffer.from(body.transcript, 'utf8');
    const transcriptSha = createHash('sha256').update(transcript).digest('hex');
    const sha256 = createHash('sha256').update(videoManifest(body.provider, ref, body.durationSec, transcriptSha)).digest('hex');

    const byId = await this.library.byId(id);
    if (byId) {
      if (byId.sha256 === sha256) return toAdminMedia(await this.refreshed(byId, now));
      throw new AppError('CONFLICT', `"${id}" already holds another video or transcript. A media id never changes; import this one under a new id.`);
    }
    const bySha = await this.library.bySha(sha256);
    if (bySha) throw new AppError('CONFLICT', `This video and transcript are already in the library as "${bySha.id}"; pin that one.`);

    const facts = await this.ask(() => host.facts(ref), { id, provider: body.provider });
    if (facts.publicPlayback)
      throw validationFailed([{ path: 'ref', message: `this ${body.provider} video plays without a signed link; turn on signed urls (Stream: requireSignedURLs) so only signed-in doctors can watch it` }]);
    if (facts.durationSec !== null && Math.abs(facts.durationSec - body.durationSec) > LENGTH_SLACK_SECONDS)
      throw validationFailed([{ path: 'durationSec', message: `${body.provider} says this video is ${facts.durationSec} s long, not ${body.durationSec} s` }]);

    await this.storeTranscript(store, id, sha256, transcript);
    const record: Omit<MediaRecord, 'createdAt' | 'updatedAt'> = {
      id,
      kind: 'video',
      status: facts.ready ? 'ready' : 'processing',
      sha256,
      width: null,
      height: null,
      bytes: transcript.byteLength,
      contentType: 'text/plain; charset=utf-8',
      variants: [],
      provenance: body.source,
      provider: body.provider,
      providerRef: ref,
      title: body.title,
      durationSec: body.durationSec,
    };
    if (!(await this.library.create(record, actor, now))) {
      const raced = await this.library.byId(id);
      if (raced?.sha256 === sha256) return toAdminMedia(raced);
      throw new AppError('CONFLICT', `"${id}" or this video was taken while importing; list the library and pin the entry there.`);
    }
    log.info('MEDIA_VIDEO_IMPORTED', 'video imported', { id, sha256, provider: body.provider, ready: facts.ready, durationSec: body.durationSec });
    return toAdminMedia((await this.library.byId(id))!);
  }

  /**
   * Imports a part of a library video as its own entry (R1-105, ADR-0027). Every check and the transcript come first;
   * only then is a Stream video cut, named so a retry finds that cut instead of making another. YouTube needs no host
   * call: the part plays the lecture's id inside its range. Same body again: the entry; a race lost: our cut deleted.
   */
  private async importPart(id: string, body: ImportVideoBody, part: ImportVideoPart, actor: Actor, now: Date): Promise<AdminMedia> {
    const store = this.store;
    if (!store) throw new AppError('DEPENDENCY_UNAVAILABLE', 'Media storage is not set up on this server (STORAGE_S3_*); transcripts are kept there.');
    const transcript = Buffer.from(body.transcript, 'utf8');
    const transcriptSha = createHash('sha256').update(transcript).digest('hex');
    const sha256 = createHash('sha256').update(videoPartManifest(body.provider, body.durationSec, transcriptSha, part)).digest('hex');

    // A retry is answered before anything else is checked: the entry it made stands, whatever the lecture is now.
    const byId = await this.library.byId(id);
    if (byId && byId.sha256 !== sha256) throw new AppError('CONFLICT', `"${id}" already holds another video or transcript. A media id never changes; import this one under a new id.`);
    if (byId && !(byId.status === 'unavailable' && byId.provider !== 'youtube')) return toAdminMedia(await this.refreshed(byId, now));
    if (!byId) {
      const bySha = await this.library.bySha(sha256);
      if (bySha) throw new AppError('CONFLICT', `This part and transcript are already in the library as "${bySha.id}"; pin that one.`);
    }
    const source = await this.library.byId(part.of);
    const problems = partProblems(body, part, source);
    if (problems.length) throw validationFailed(problems);
    const src = source!;
    const host = this.host(src.provider!);
    await this.storeTranscript(store, id, sha256, transcript);

    let ref = src.providerRef!;
    let cut = false;
    if (src.provider !== 'youtube') {
      if (!host.clip) throw new AppError('DEPENDENCY_UNAVAILABLE', `${src.provider} cannot cut a part on this server.`);
      // An entry whose cut failed to encode is cut again, under a name of its own (so its retry adopts the new cut).
      const name = byId ? recutName(id, sha256, byId.providerRef!) : clipName(id, sha256);
      const found = host.findClip ? await this.ask(() => host.findClip!(name), { id, provider: src.provider }) : null;
      ref = found ?? (await this.ask(() => host.clip!(src.providerRef!, { from: part.from, to: part.to }, name), { id, provider: src.provider })).ref;
      cut = !found;
      log.info('MEDIA_VIDEO_CLIPPED', found ? 'a part found its earlier cut on the host' : 'a part was cut on the host', { id, of: part.of, from: part.from, to: part.to, ref, adopted: !!found, again: !!byId });
    }
    if (byId) {
      if (!(await this.library.recut(id, byId.providerRef!, ref, now))) {
        const after = await this.library.byId(id);
        if (cut && after?.providerRef !== ref) await this.removeCut(host, ref, id);
        return toAdminMedia(after!);
      }
      return toAdminMedia((await this.library.byId(id))!);
    }
    const record: Omit<MediaRecord, 'createdAt' | 'updatedAt'> = {
      id,
      kind: 'video',
      status: src.provider === 'youtube' ? 'ready' : 'processing',
      sha256,
      width: null,
      height: null,
      bytes: transcript.byteLength,
      contentType: 'text/plain; charset=utf-8',
      variants: [],
      provenance: body.source,
      provider: src.provider,
      providerRef: ref,
      title: body.title,
      durationSec: body.durationSec,
      part: { of: part.of, from: part.from, to: part.to, sourceSec: src.durationSec! },
    };
    if (!(await this.library.create(record, actor, now))) {
      const raced = await this.library.byId(id);
      // Our cut goes unless the winner holds it (a cut we adopted by name included: the winner made its own or holds this one).
      if (src.provider !== 'youtube' && raced?.providerRef !== ref) await this.removeCut(host, ref, id);
      if (raced?.sha256 === sha256) return toAdminMedia(raced);
      throw new AppError('CONFLICT', `"${id}" or this part was taken while importing; list the library and pin the entry there.`);
    }
    log.info('MEDIA_VIDEO_IMPORTED', 'video part imported', { id, sha256, provider: src.provider, of: part.of, from: part.from, to: part.to, durationSec: body.durationSec });
    return toAdminMedia((await this.library.byId(id))!);
  }

  /**
   * Asks the host again about a video still being prepared (the admin connector's check_video): ready once the host
   * is ready and measures the length we hold (within 2 s); unavailable when the host gave up. Whatever else: as it is.
   */
  async check(id: string, now = new Date()): Promise<AdminMedia> {
    const v = await this.library.byId(id);
    if (!v || v.kind !== 'video') throw new AppError('NOT_FOUND', `No video "${id}".`);
    return toAdminMedia(await this.refreshed(v, now, true));
  }

  /**
   * A signed-in doctor's grant to play a video, or a range of it, from a note. ADR-0008 §4: the same access rule as
   * reading the topic, so the topic must be live (signed off) and pin exactly this entry (id and hash).
   */
  async play(topic: string, id: string, range: PlayVideoBody, doctorId: string, now = new Date()): Promise<VideoGrant> {
    const found = await this.inNote(topic, id);
    this.needsUpdate(found, range.parts === true);
    this.spendGrant(doctorId, now);
    const v = await this.refreshed(found, now);
    if (v.status !== 'ready') throw new AppError('VIDEO_NOT_READY', 'This video is still being prepared. Try again in a few minutes.');
    const duration = v.durationSec!;
    if ((range.start ?? 0) >= duration) throw validationFailed([{ path: 'start', message: `the video is ${duration} s long` }]);
    const end = range.end === undefined ? undefined : Math.min(range.end, duration);
    const host = this.host(v.provider!);
    const at = this.onHost(v, { start: range.start, end });
    const p = await this.ask(() => host.playback(v.providerRef!, at, now), { id, provider: v.provider });
    log.info('MEDIA_VIDEO_GRANT', 'video play granted', { id, provider: v.provider, doctorId, topic, start: range.start ?? null, end: end ?? null });
    return {
      id: v.id,
      provider: v.provider!,
      title: v.title!,
      durationSec: duration,
      start: range.start ?? null,
      end: end ?? null,
      poster: p.poster,
      credit: v.provenance.credit,
      play: p.play,
      part: wirePart(v),
    };
  }

  /**
   * A video's poster for the note, before it is played (the same access rule). Not a play: nothing is logged as watched,
   * and it is counted apart from play grants, with room for a note's videos opened many times. A video not ready yet,
   * or a host that cannot answer, has no poster: the note still shows the video, on black.
   */
  async poster(topic: string, id: string, doctorId: string, now = new Date(), parts = false): Promise<{ id: string; poster: string | null; part: VideoPart | null }> {
    const v = await this.inNote(topic, id);
    this.needsUpdate(v, parts);
    this.spend(this.posters, POSTERS_PER_WINDOW, doctorId, now);
    const part = wirePart(v);
    if (v.status !== 'ready') return { id, poster: null, part };
    try {
      const p = await this.ask(() => this.host(v.provider!).playback(v.providerRef!, this.onHost(v, {}), now), { id, provider: v.provider });
      return { id, poster: p.poster, part };
    } catch {
      return { id, poster: null, part };
    }
  }

  /**
   * A YouTube part plays the lecture, so an app must map its times (`hostRange`); one that does not say it can would
   * play the lecture from its start. A Stream part is its own cut and plays anywhere.
   */
  private needsUpdate(v: MediaRecord, parts: boolean): void {
    if (v.part && v.provider === 'youtube' && !parts) throw new AppError('VIDEO_NEEDS_UPDATE', 'Update the app to play this clip.');
  }

  /** The range to ask the host for: a YouTube part's own time mapped into its lecture, always ending at the part's end. */
  private onHost(v: MediaRecord, range: { start?: number; end?: number }): { start?: number; end?: number } {
    return v.part && v.provider === 'youtube' ? hostRange(v.part, range) : range;
  }

  /** Our reviewed transcript of a video in a note (the same rule as playing it). */
  async transcript(topic: string, id: string): Promise<{ id: string; text: string }> {
    const v = await this.inNote(topic, id);
    if (!this.store) throw new AppError('DEPENDENCY_UNAVAILABLE', 'The transcript could not be loaded just now.');
    let found;
    try {
      found = await this.store.get(transcriptKey(v.sha256));
    } catch (e) {
      log.error('MEDIA_READ_FAILED', 'could not read a transcript', { id, cause: (e as Error).name, error: (e as Error).message });
      throw new AppError('DEPENDENCY_UNAVAILABLE', 'The transcript could not be loaded just now.');
    }
    if (!found) {
      log.error('MEDIA_OBJECT_MISSING', 'a video transcript is missing from the bucket', { id, sha256: v.sha256 });
      throw new AppError('NOT_FOUND', 'This video has no transcript.');
    }
    return { id: v.id, text: Buffer.from(found.bytes).toString('utf8') };
  }

  /** A `processing` video asks its host again, and is recorded ready once the host is. */
  private async refreshed(v: MediaRecord, now: Date, strict = false): Promise<MediaRecord> {
    if (v.status !== 'processing') return v;
    const facts = await this.ask(() => this.host(v.provider!).facts(v.providerRef!), { id: v.id, provider: v.provider });
    if (facts.failed) {
      await this.library.markUnavailable(v.id, now);
      log.warn('MEDIA_VIDEO_FAILED', 'the host gave up preparing a video', { id: v.id, provider: v.provider });
      return { ...v, status: 'unavailable', updatedAt: now };
    }
    if (!facts.ready) return v;
    if (facts.durationSec !== null && v.durationSec !== null && Math.abs(facts.durationSec - v.durationSec) > LENGTH_SLACK_SECONDS) {
      log.warn('MEDIA_VIDEO_LENGTH_MISMATCH', 'the host measured another length than the library holds', { id: v.id, host: facts.durationSec, ours: v.durationSec });
      if (strict) throw validationFailed([{ path: 'durationSec', message: `${v.provider} says this video is ${facts.durationSec} s long, not ${v.durationSec} s; it stays processing` }]);
      return v;
    }
    await this.library.markReady(v.id, now);
    log.info('MEDIA_VIDEO_READY', 'a video the host was preparing is ready', { id: v.id, provider: v.provider });
    return { ...v, status: 'ready', updatedAt: now };
  }

  private async storeTranscript(store: ObjectStore, id: string, sha256: string, transcript: Buffer): Promise<void> {
    try {
      await store.put(transcriptKey(sha256), transcript, 'text/plain; charset=utf-8');
    } catch (e) {
      log.error('MEDIA_STORE_FAILED', 'could not store a transcript', { id, sha256, cause: (e as Error).name, error: (e as Error).message });
      throw new AppError('DEPENDENCY_UNAVAILABLE', 'We could not store the transcript just now. Try again.');
    }
  }

  /** Best effort: a cut nobody will pin costs storage on the host, so it goes; a failure is logged with its id. */
  private async removeCut(host: VideoHost, ref: string, id: string): Promise<void> {
    try {
      await host.remove?.(ref);
      log.info('MEDIA_VIDEO_CLIP_REMOVED', 'a cut whose import lost a race was deleted', { id, ref });
    } catch (e) {
      log.warn('MEDIA_VIDEO_CLIP_ORPHANED', 'a cut whose import lost a race could not be deleted', { id, ref, error: (e as Error).message });
    }
  }

  private spendGrant(doctorId: string, now: Date): void {
    this.spend(this.grants, GRANTS_PER_WINDOW, doctorId, now);
  }

  /** Counts one ask in a doctor's 10-minute window, refusing past `limit`. */
  private spend(window: Map<string, number[]>, limit: number, doctorId: string, now: Date): void {
    const since = now.getTime() - GRANT_WINDOW_MS;
    const recent = (window.get(doctorId) ?? []).filter((t) => t > since);
    if (recent.length >= limit) {
      log.warn('MEDIA_VIDEO_GRANT_LIMIT', 'a doctor asked for too many videos', { doctorId, kind: window === this.posters ? 'poster' : 'play' });
      throw new AppError('RATE_LIMITED', 'Too many videos started at once. Try again in a few minutes.');
    }
    recent.push(now.getTime());
    window.set(doctorId, recent);
    if (window.size > 10_000) for (const [k, ts] of window) if (!ts.some((t) => t > since)) window.delete(k);
  }

  /** The video, when the topic's live, signed-off note pins exactly this entry (id and hash); else NOT_FOUND. */
  private async inNote(topic: string, id: string): Promise<MediaRecord> {
    const v = await this.video(id);
    const live = await this.topics.live(topic);
    const pinned = !!live?.version.signOff && live.document.blocks.some((b) => b.type === 'video' && b.video.id === id && b.video.sha256 === v.sha256);
    if (!pinned) throw new AppError('NOT_FOUND', 'This video is not in a note you can read.');
    return v;
  }

  private async video(id: string): Promise<MediaRecord> {
    const v = await this.library.byId(id);
    if (!v || v.kind !== 'video' || v.status === 'unavailable') throw new AppError('NOT_FOUND', `No video "${id}".`);
    return v;
  }

  private host(provider: string): VideoHost {
    const host = this.hosts[provider as keyof VideoHosts];
    if (!host) throw new AppError('DEPENDENCY_UNAVAILABLE', `${provider} videos are not set up on this server yet.`);
    return host;
  }

  /** Runs a host call, mapping its typed failures to ours and logging them by code. */
  private async ask<T>(call: () => Promise<T>, ctx: Record<string, unknown>): Promise<T> {
    try {
      return await call();
    } catch (e) {
      if (!(e instanceof VideoHostFailure)) throw e;
      log.warn(e.code, 'video host call failed', { ...ctx, error: e.message });
      if (e.code === 'VIDEO_NOT_FOUND') throw validationFailed([{ path: 'ref', message: 'the video host has no such video' }]);
      throw new AppError('DEPENDENCY_UNAVAILABLE', 'The video host did not answer just now. Try again.');
    }
  }
}

/** Where a part sits in its lecture, as the grant and poster say it; null for a whole video. */
const wirePart = (v: MediaRecord): VideoPart | null => (v.part ? { from: v.part.from, to: v.part.to, sourceSec: v.part.sourceSec } : null);
