import { Inject, Injectable } from '@nestjs/common';
import { type ActiveFile, type AdminMedia, type ImportLessonBody, type LessonRun, activeContentType, activePathProblem } from '@skillrx/contracts';
import { ENV, type Env } from '../../../config/env';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { type LessonDocs, lessonDocsKey, lessonFileKey } from '../domain/active-lesson';
import type { MediaRecord } from '../domain/media';
import type { Actor } from '../domain/model';
import { MEDIA, type MediaLibrary } from '../repository/media';
import { TOPICS, type Topics } from '../repository/topics';
import { checkLessonExport, docsMatchPin, sha256Hex } from './active-lesson-check';
import { parsePublisherKeys, type PublisherKeys } from './active-lesson-keys';
import { fetchLessonDocs, fetchLessonFiles, type LessonSource } from './active-lesson-fetch';
import { mintRunToken, readRunToken, RUN_TOKEN_MAX_SEC } from './active-run-token';
import { OBJECT_STORE, type ObjectStore, REMOTE_FILES, type RemoteFiles } from './media-ports';
import { toAdminMedia } from './media.service';

/** Runs a doctor may open in 10 minutes: a reading session's worth, not a loop. */
const RUNS_PER_WINDOW = 30;
const RUN_WINDOW_MS = 10 * 60 * 1000;
/** File reads per run per minute (a lesson is ~40 files; seeking its sounds adds range reads). */
const READS_PER_RUN_MINUTE = 600;
const RUN_SECRET_MIN = 32;
/** Signed documents kept in memory, by pin (checked against it when loaded; they never change under a pin). */
const DOCS_CACHE = 64;
/** Checked file bytes kept in memory, so a range read or a reload does not fetch and hash the whole file again. */
const FILE_CACHE_BYTES = 48 * 1024 * 1024;

export interface ServedLessonFile {
  data: Buffer;
  contentType: string;
  sha256: string;
}

/**
 * Alpha active lessons in the media library (ADR-0008 §6): import an export into our bucket, open a run of one from a live
 * note, and serve that run's files under its token. The bytes are checked against the signed manifest at import and
 * again on every read: the bucket is not trusted to still hold what was signed.
 */
@Injectable()
export class ActiveLessonService {
  private readonly keys: PublisherKeys;
  private readonly runs = new Map<string, number[]>();
  private readonly reads = new Map<string, number[]>();
  private readonly docs = new Map<string, LessonDocs>();
  /** By file sha256 (content-addressed: a hit is the very bytes the manifest names). Oldest first. */
  private readonly files = new Map<string, Buffer>();
  private filesBytes = 0;

  constructor(
    @Inject(MEDIA) private readonly library: MediaLibrary,
    @Inject(OBJECT_STORE) private readonly store: ObjectStore | null,
    @Inject(REMOTE_FILES) private readonly remote: RemoteFiles,
    @Inject(TOPICS) private readonly topics: Topics,
    @Inject(ENV) private readonly env: Env,
  ) {
    this.keys = parsePublisherKeys(env.ACTIVE_LESSON_PUBLISHER_KEYS);
    if (!this.keys.ok && this.keys.reason === 'invalid') log.error('ACTIVE_KEYS_INVALID', 'ACTIVE_LESSON_PUBLISHER_KEYS is invalid: no lesson can be imported', { detail: this.keys.detail });
  }

  /**
   * Imports a lesson under our id from the content side's export folder. Signed or nothing; every file is fetched and
   * checked before the entry exists, so a failure leaves no entry (files already copied are content-addressed and harmless).
   * The same export again under the same id is a retry and answers the entry.
   */
  async importLesson(id: string, body: ImportLessonBody, actor: Actor, now = new Date()): Promise<AdminMedia> {
    const store = this.store;
    if (!store) throw new AppError('DEPENDENCY_UNAVAILABLE', 'Media storage is not set up on this server (STORAGE_S3_*); lessons are kept there.');
    const source: LessonSource = { from: new URL(body.from), hosts: this.env.ACTIVE_LESSON_SOURCE_HOSTS, remote: this.remote };
    const pkg = checkLessonExport(await fetchLessonDocs(source), this.keys);

    const byId = await this.library.byId(id);
    if (byId) {
      if (byId.sha256 === pkg.pin) return toAdminMedia(byId);
      throw new AppError('CONFLICT', `"${id}" already holds another lesson or picture. A media id never changes; import this one under a new id.`);
    }
    const bySha = await this.library.bySha(pkg.pin);
    if (bySha) throw new AppError('CONFLICT', `This lesson is already in the library as "${bySha.id}"; pin that one.`);

    await fetchLessonFiles(source, pkg.files, async (file, bytes) => this.put(store, lessonFileKey(pkg.manifest.contentHash, file.path), bytes, activeContentType(file.path)!));
    const docs: LessonDocs = { manifest: pkg.manifest, tutor: pkg.tutor, proof: pkg.proof, signature: pkg.signature };
    await this.put(store, lessonDocsKey(pkg.manifest.contentHash, pkg.pin), Buffer.from(JSON.stringify(docs), 'utf8'), 'application/json');

    const record: Omit<MediaRecord, 'createdAt' | 'updatedAt'> = {
      id,
      kind: 'active-lesson',
      status: 'ready',
      sha256: pkg.pin,
      width: null,
      height: null,
      bytes: pkg.bytes,
      contentType: 'text/html',
      variants: [],
      provenance: body.source,
      provider: null,
      providerRef: pkg.manifest.contentHash,
      title: pkg.manifest.title,
      durationSec: pkg.manifest.typicalSec,
    };
    if (!(await this.library.create(record, actor, now))) {
      const raced = await this.library.byId(id);
      if (raced?.sha256 === pkg.pin) return toAdminMedia(raced);
      throw new AppError('CONFLICT', `"${id}" or this lesson was taken while importing; list the library and pin the entry there.`);
    }
    log.info('MEDIA_LESSON_IMPORTED', 'active lesson imported', { id, pin: pkg.pin, contentHash: pkg.manifest.contentHash, lessonCode: pkg.manifest.code, files: pkg.files.length, bytes: pkg.bytes, keyId: pkg.signature.keyId });
    return toAdminMedia((await this.library.byId(id))!);
  }

  /**
   * Opens a run of a lesson for a signed-in doctor: the same access rule as reading the topic, so the topic's live,
   * signed-off note must pin exactly this entry. The run link lasts two hours and names no doctor.
   */
  async run(topic: string, id: string, doctorId: string, now = new Date()): Promise<LessonRun> {
    const lesson = await this.inNote(topic, id);
    const secret = this.runSecret();
    const origin = this.apiOrigin();
    if (!secret || !origin) throw new AppError('DEPENDENCY_UNAVAILABLE', 'Active lessons cannot be opened on this server yet.');
    this.spend(this.runs, RUNS_PER_WINDOW, RUN_WINDOW_MS, doctorId, now, 'Too many lessons opened at once. Try again in a few minutes.');
    const { manifest } = await this.lessonDocs(lesson);
    const nowSec = Math.floor(now.getTime() / 1000);
    const exp = nowSec + RUN_TOKEN_MAX_SEC;
    const token = mintRunToken({ mediaId: lesson.id, pin: lesson.sha256, contentHash: manifest.contentHash, exp }, secret, nowSec);
    log.info('MEDIA_LESSON_RUN', 'active lesson run opened', { id, topic, doctorId });
    return {
      id: lesson.id,
      contentHash: manifest.contentHash,
      runUrl: `${origin}/v1/active/r/${token}/${manifest.entry}`,
      expiresAt: new Date(exp * 1000).toISOString(),
      title: manifest.title,
      minutes: Math.max(1, Math.ceil(manifest.typicalSec / 60)),
      lang: manifest.lang,
      resume: manifest.resume,
      moments: manifest.moments.map((m) => ({ id: m.id, kind: m.kind, title: m.title })),
      targets: manifest.targets.map((t) => ({ id: t.id, label: t.label })),
    };
  }

  /** One file of a run, for its token. Every refusal is the same NOT_FOUND, so the route says nothing about what exists. */
  async file(token: string, path: string, now = new Date()): Promise<ServedLessonFile> {
    const notFound = new AppError('NOT_FOUND', 'Not found.');
    const secret = this.runSecret();
    if (!secret || !this.store) throw notFound;
    const read = readRunToken(token, secret, Math.floor(now.getTime() / 1000));
    if (!read.ok) throw notFound;
    const contentType = activeContentType(path);
    if (activePathProblem(path) || !contentType) throw notFound;
    const { claims } = read;
    this.spend(this.reads, READS_PER_RUN_MINUTE, 60_000, claims.runId, now, 'Too many requests for this lesson.');
    const lesson = await this.library.byId(claims.mediaId);
    if (!lesson || lesson.kind !== 'active-lesson' || lesson.status !== 'ready' || lesson.sha256 !== claims.pin || lesson.providerRef !== claims.contentHash) throw notFound;
    const file = (await this.lessonDocs(lesson)).manifest.files.find((f: ActiveFile) => f.path === path);
    if (!file) throw notFound;
    const data = await this.checkedFile(lesson, claims.contentHash, file);
    if (!data) throw notFound;
    return { data, contentType, sha256: file.sha256 };
  }

  /** A file's bytes, checked against its signed sha256 once and then kept in memory; null when the bucket no longer holds them. */
  private async checkedFile(lesson: MediaRecord, contentHash: string, file: ActiveFile): Promise<Buffer | null> {
    const hit = this.files.get(file.sha256);
    if (hit) {
      this.files.delete(file.sha256);
      this.files.set(file.sha256, hit);
      return hit;
    }
    const found = await this.store!.get(lessonFileKey(contentHash, file.path)).catch((e: Error) => {
      log.error('MEDIA_READ_FAILED', 'could not read a lesson file', { id: lesson.id, path: file.path, cause: e.name, error: e.message });
      return null;
    });
    const data = found ? Buffer.from(found.bytes) : null;
    if (!data || data.length !== file.bytes || sha256Hex(data) !== file.sha256) {
      if (found) log.error('MEDIA_LESSON_TAMPERED', 'a lesson file in the bucket no longer matches its signed manifest', { id: lesson.id, path: file.path });
      else log.error('MEDIA_OBJECT_MISSING', 'a lesson file is missing from the bucket', { id: lesson.id, path: file.path });
      return null;
    }
    if (data.length <= FILE_CACHE_BYTES / 4) {
      this.files.set(file.sha256, data);
      this.filesBytes += data.length;
      for (const [k, v] of this.files) {
        if (this.filesBytes <= FILE_CACHE_BYTES) break;
        this.files.delete(k);
        this.filesBytes -= v.length;
      }
    }
    return data;
  }

  /** The browser origins that may frame a run, and whether this is a local server (localhost may too). */
  frameOrigins(): { origins: string[]; local: boolean } {
    const listed = this.env.CORS_ORIGINS.split(',').map((o) => o.trim()).filter(Boolean);
    const web = this.env.LEARNER_WEB_URL ? [new URL(this.env.LEARNER_WEB_URL).origin] : [];
    return { origins: [...new Set([...web, ...listed])], local: this.env.APP_ENV === 'local' };
  }

  /** The API's public origin, which run urls and their CSP name. Local without PUBLIC_API_URL: localhost. */
  apiOrigin(): string | null {
    if (this.env.PUBLIC_API_URL) return new URL(this.env.PUBLIC_API_URL).origin;
    return this.env.APP_ENV === 'local' ? `http://localhost:${this.env.PORT}` : null;
  }

  private runSecret(): string | null {
    const s = this.env.ACTIVE_LESSON_RUN_SECRET;
    return s && s.length >= RUN_SECRET_MIN ? s : null;
  }

  private async put(store: ObjectStore, key: string, bytes: Uint8Array, contentType: string): Promise<void> {
    try {
      await store.put(key, bytes, contentType);
    } catch (e) {
      log.error('MEDIA_STORE_FAILED', 'could not store a lesson file', { key, cause: (e as Error).name, error: (e as Error).message });
      throw new AppError('DEPENDENCY_UNAVAILABLE', 'We could not store the lesson just now. Try again.');
    }
  }

  /** The signed documents stored at import, checked against the entry's pin (from the database), then cached by pin. */
  private async lessonDocs(lesson: MediaRecord): Promise<LessonDocs> {
    const cached = this.docs.get(lesson.sha256);
    if (cached) return cached;
    const found = this.store ? await this.store.get(lessonDocsKey(lesson.providerRef!, lesson.sha256)).catch(() => null) : null;
    let docs: LessonDocs | null = null;
    try {
      docs = found ? (JSON.parse(Buffer.from(found.bytes).toString('utf8')) as LessonDocs) : null;
    } catch {
      docs = null;
    }
    if (!docs || !docsMatchPin(docs, lesson.sha256, lesson.providerRef!)) {
      if (found) log.error('MEDIA_LESSON_TAMPERED', 'a lesson\'s documents in the bucket no longer match its pin', { id: lesson.id });
      else log.error('MEDIA_OBJECT_MISSING', 'a lesson\'s documents are missing from the bucket', { id: lesson.id });
      throw new AppError('NOT_FOUND', 'This lesson could not be opened.');
    }
    if (this.docs.size >= DOCS_CACHE) this.docs.delete(this.docs.keys().next().value!);
    this.docs.set(lesson.sha256, docs);
    return docs;
  }

  /** Counts one use in a window, refusing past `limit`. One process serves the API; a restart forgives. */
  private spend(window: Map<string, number[]>, limit: number, ms: number, key: string, now: Date, message: string): void {
    const since = now.getTime() - ms;
    const recent = (window.get(key) ?? []).filter((t) => t > since);
    if (recent.length >= limit) {
      if (recent.length === limit) log.warn('MEDIA_LESSON_LIMIT', 'a lesson limit was reached', { kind: window === this.runs ? 'run' : 'read' });
      recent.push(now.getTime());
      window.set(key, recent.slice(-limit - 1));
      throw new AppError('RATE_LIMITED', message);
    }
    recent.push(now.getTime());
    window.set(key, recent);
    if (window.size > 10_000) for (const [k, ts] of window) if (!ts.some((t) => t > since)) window.delete(k);
  }

  /** The lesson, when the topic's live, signed-off note pins exactly this entry (id and hash); else NOT_FOUND. */
  private async inNote(topic: string, id: string): Promise<MediaRecord> {
    const lesson = await this.library.byId(id);
    if (!lesson || lesson.kind !== 'active-lesson' || lesson.status !== 'ready') throw new AppError('NOT_FOUND', `No lesson "${id}".`);
    const live = await this.topics.live(topic);
    const pinned = !!live?.version.signOff && live.document.blocks.some((b) => b.type === 'active-lesson' && b.lesson.id === id && b.lesson.sha256 === lesson.sha256);
    if (!pinned) throw new AppError('NOT_FOUND', 'This lesson is not in a note you can read.');
    return lesson;
  }
}
