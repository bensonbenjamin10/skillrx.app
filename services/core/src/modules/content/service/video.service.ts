import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { type AdminMedia, type ImportVideoBody, type PlayVideoBody, type VideoGrant, videoManifest } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { type MediaRecord, transcriptKey } from '../domain/media';
import type { Actor } from '../domain/model';
import { MEDIA, type MediaLibrary } from '../repository/media';
import { OBJECT_STORE, type ObjectStore } from './media-ports';
import { toAdminMedia } from './media.service';
import { validationFailed } from './issues';
import { VIDEO_HOSTS, type VideoHost, VideoHostFailure, type VideoHosts } from './video-ports';

/** The host's length and ours may differ by rounding; past this they are two different videos. */
const LENGTH_SLACK_SECONDS = 2;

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
  ) {}

  /**
   * Imports a video under our id. The pin is a hash over host, reference, length and transcript, so the same import
   * again is a retry and answers the entry, and a changed transcript is a new entry under a new id.
   */
  async importVideo(id: string, body: ImportVideoBody, actor: Actor, now = new Date()): Promise<AdminMedia> {
    const store = this.store;
    if (!store) throw new AppError('DEPENDENCY_UNAVAILABLE', 'Media storage is not set up on this server (STORAGE_S3_*); transcripts are kept there.');
    const host = this.host(body.provider);
    const transcript = Buffer.from(body.transcript, 'utf8');
    const transcriptSha = createHash('sha256').update(transcript).digest('hex');
    const sha256 = createHash('sha256').update(videoManifest(body.provider, body.ref, body.durationSec, transcriptSha)).digest('hex');

    const byId = await this.library.byId(id);
    if (byId) {
      if (byId.sha256 === sha256) return toAdminMedia(byId);
      throw new AppError('CONFLICT', `"${id}" already holds another video or transcript. A media id never changes; import this one under a new id.`);
    }
    const bySha = await this.library.bySha(sha256);
    if (bySha) throw new AppError('CONFLICT', `This video and transcript are already in the library as "${bySha.id}"; pin that one.`);

    const facts = await this.ask(() => host.facts(body.ref), { id, provider: body.provider });
    if (facts.durationSec !== null && Math.abs(facts.durationSec - body.durationSec) > LENGTH_SLACK_SECONDS)
      throw validationFailed([{ path: 'durationSec', message: `${body.provider} says this video is ${facts.durationSec} s long, not ${body.durationSec} s` }]);

    try {
      await store.put(transcriptKey(sha256), transcript, 'text/plain; charset=utf-8');
    } catch (e) {
      log.error('MEDIA_STORE_FAILED', 'could not store a transcript', { id, sha256, cause: (e as Error).name, error: (e as Error).message });
      throw new AppError('DEPENDENCY_UNAVAILABLE', 'We could not store the transcript just now. Try again.');
    }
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
      providerRef: body.ref,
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

  /** A signed-in doctor's grant to play a video, or a range of it. */
  async play(id: string, range: PlayVideoBody, doctorId: string, now = new Date()): Promise<VideoGrant> {
    const v = await this.video(id);
    const duration = v.durationSec!;
    if ((range.start ?? 0) >= duration) throw validationFailed([{ path: 'start', message: `the video is ${duration} s long` }]);
    const end = range.end === undefined ? undefined : Math.min(range.end, duration);
    const host = this.host(v.provider!);
    const p = await this.ask(() => host.playback(v.providerRef!, { start: range.start, end }, now), { id, provider: v.provider });
    log.info('MEDIA_VIDEO_GRANT', 'video play granted', { id, provider: v.provider, doctorId, start: range.start ?? null, end: end ?? null });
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
    };
  }

  /** Our reviewed transcript of a video. */
  async transcript(id: string): Promise<{ id: string; text: string }> {
    const v = await this.video(id);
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
