import { Inject, Injectable } from '@nestjs/common';
import { type ListenManifest, type ListenRecordBody, type ListenRecordResponse, type ListenStatus, MEDIA_PASS_PARAM } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { DOCTOR_STUDY, type DoctorStudy } from '../../../platform/study';
import { depthIn } from '../domain/grounding-places';
import { assembleManifest } from '../domain/listen-manifest';
import { plannedRecordings } from '../domain/listen-recordings';
import { LISTEN_STORE, type ListenStore } from '../repository/listen';
import { ListenRecorder } from './listen-recorder.service';
import { sha256 } from './listen-script.service';
import { OBJECT_STORE, type ObjectStore } from './media-ports';

/** How long an audio link works (plan §3.2): long enough to play and seek through a section, short enough not to keep. */
export const LISTEN_LINK_SECONDS = 3600;

/**
 * Listen's reads and the admin's fixes (R1-25 P2a): the doctor's manifest of a live note at their depth, and the admin's
 * status and re-record of a note's recordings (the connector's `listen_status` and `record_listen`). Recording itself
 * needs no admin act: publish is enough.
 */
@Injectable()
export class ListenService {
  constructor(
    @Inject(LISTEN_STORE) private readonly store: ListenStore,
    @Inject(ListenRecorder) private readonly recorder: ListenRecorder,
    @Inject(DOCTOR_STUDY) private readonly study: DoctorStudy,
    @Inject(ENV) private readonly env: Env,
    @Inject(OBJECT_STORE) private readonly objects: ObjectStore | null,
  ) {}

  /**
   * Where a recorded file is served from (the pass already checked): a link signed by the bucket for
   * LISTEN_LINK_SECONDS, so the bytes and Range requests go to the bucket, not through the API. The in-memory bucket
   * cannot sign one; locally its bytes come from the byte route. 404 when the file is not recorded; 503 when no bucket
   * here can serve it.
   */
  async fileLocation(key: string, pass: string): Promise<string> {
    // The row names its own file (one per claim that finished, review M2), so the route always serves the bytes the
    // manifest's sizes and times describe.
    const file = await this.store.readyFile(key);
    if (!file) throw new AppError('NOT_FOUND', 'No such recording.');
    const signed = this.objects ? await this.objects.signedGetUrl(file, LISTEN_LINK_SECONDS) : null;
    if (signed) return signed;
    if (this.env.APP_ENV !== 'local' || !this.objects) throw new AppError('DEPENDENCY_UNAVAILABLE', 'Recordings are not served from this server.');
    return `/media/listen-local/${file.slice('listen/'.length)}?${MEDIA_PASS_PARAM}=${encodeURIComponent(pass)}`;
  }

  /** The local byte route's file, by its name in the bucket (APP_ENV=local only; elsewhere it does not exist). */
  async localFile(name: string): Promise<Uint8Array> {
    const found = this.env.APP_ENV === 'local' ? await this.objects?.get(`listen/${name}`) : null;
    if (!found) throw new AppError('NOT_FOUND', 'No such recording.');
    return found.bytes;
  }

  /** 404 when the note is not live, or in the seconds after a publish before the recorder has built its script. */
  async manifest(doctorId: string, slug: string): Promise<ListenManifest> {
    const live = await this.store.liveScript(slug);
    if (!live) throw new AppError('NOT_FOUND', 'This note is not live.');
    if (!live.script) throw new AppError('NOT_FOUND', 'Listen is not ready for this note yet.');
    const { segment } = await this.study.studyOf(doctorId);
    const depth = depthIn(live.script.served.map((s) => ({ segment: s })), segment);
    const key = this.recorder.standard()?.key(null) ?? null;
    const recordings = key ? await this.store.recordings(plannedRecordings(live.script, key, sha256).map((r) => r.key)) : new Map();
    return assembleManifest({ slug: live.slug, version: live.version, lexiconHash: live.lexiconHash, script: live.script, depth, standardKey: key, recording: (k) => recordings.get(k), hash: sha256 });
  }

  async status(slug: string | undefined, now = new Date()): Promise<ListenStatus> {
    const notes = await this.store.status(slug ?? null, now);
    if (slug && !notes.length) throw new AppError('NOT_FOUND', 'This note is not live.');
    const standard = this.recorder.standard();
    return {
      voices: [
        {
          voice: 'standard',
          bound: standard !== null,
          key: standard?.key(null) ?? null,
          spentToday: await this.store.spentToday('standard', now),
          budget: this.env.LISTEN_DAILY_CHARS_STANDARD,
          pausedUntil: this.recorder.pausedUntil('standard', now)?.toISOString() ?? null,
        },
        // A teacher's voice comes with R1-25 P3.
        { voice: 'teacher', bound: false, key: null, spentToday: 0, budget: 0, pausedUntil: null },
      ],
      notes,
    };
  }

  /** Puts a note's failed rows (or all of them) back to pending and nudges the recorder. */
  async record(slug: string, body: ListenRecordBody, now = new Date()): Promise<ListenRecordResponse> {
    if (body.voice !== 'standard' || !this.recorder.standard()) throw new AppError('DEPENDENCY_UNAVAILABLE', `No ${body.voice} voice is bound on this server.`);
    const reset = await this.store.reset(slug, body.failedOnly, now);
    if (reset === null) throw new AppError('NOT_FOUND', 'This note is not live.');
    log.info('LISTEN_RECORD_ASKED', `topic ${slug}`, { reset, failedOnly: body.failedOnly });
    this.recorder.nudge();
    return { reset, status: await this.status(slug, now) };
  }
}
