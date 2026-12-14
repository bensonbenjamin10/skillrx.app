import { createHash } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { type AdminMedia, type HeldPicture, type HeldVideo, IMAGE_MAX_BYTES, IMAGE_MAX_PIXELS, IMAGE_MIN_LONG_SIDE, IMAGE_TABLET_BYTES, type ImportImageBody, imageVariantWidths, pictureSourceProblem } from '@skillrx/contracts';
import { AppError } from '../../../platform/errors';
import { log } from '../../../platform/log';
import { importUrlProblem, type ImageVariant, type MediaRecord, originalKey, variantKey } from '../domain/media';
import type { Actor } from '../domain/model';
import { MEDIA, type MediaLibrary } from '../repository/media';
import { IMAGE_TOOLS, type ImageTools, ImageUnreadable, OBJECT_STORE, type ObjectStore, REMOTE_FILES, RemoteFileFailure, type RemoteFiles, type StoredObject } from './media-ports';
import { validationFailed } from './issues';

const SHA = /^[0-9a-f]{64}$/;
/** WebP quality steps for the tablet budget. */
const QUALITY = [82, 72, 62] as const;

export const toAdminMedia = (m: MediaRecord): AdminMedia => ({
  id: m.id,
  kind: m.kind,
  status: m.status,
  sha256: m.sha256,
  width: m.width,
  height: m.height,
  bytes: m.bytes,
  contentType: m.contentType,
  variants: m.variants,
  provenance: m.provenance,
  provider: m.provider,
  providerRef: m.providerRef,
  title: m.title,
  durationSec: m.durationSec,
  part: m.part ?? null,
  createdAt: m.createdAt.toISOString(),
  updatedAt: m.updatedAt.toISOString(),
});

/** The media library (ADR-0008 §4): picture imports, the admin views, and the public sizes the reader loads. */
@Injectable()
export class MediaService {
  constructor(
    @Inject(MEDIA) private readonly library: MediaLibrary,
    @Inject(OBJECT_STORE) private readonly store: ObjectStore | null,
    @Inject(IMAGE_TOOLS) private readonly images: ImageTools,
    @Inject(REMOTE_FILES) private readonly remote: RemoteFiles,
  ) {}

  /**
   * Imports a picture under our id: stores the original and its WebP sizes, then records it ready. The id is bound to
   * the file for good: the same file again is a retry and answers the entry; another file under the id is CONFLICT.
   */
  async importImage(id: string, body: ImportImageBody, actor: Actor, now = new Date()): Promise<AdminMedia> {
    const store = this.store;
    if (!store) throw new AppError('DEPENDENCY_UNAVAILABLE', 'Picture storage is not set up on this server (STORAGE_S3_*).');
    const problem = pictureSourceProblem(body.source);
    if (problem) throw validationFailed([{ path: 'source', message: problem }]);
    const started = Date.now();
    const bytes = await this.bytesOf(body);
    const sha256 = createHash('sha256').update(bytes).digest('hex');

    const same = await this.existing(id, sha256);
    if (same) return toAdminMedia(same);

    const at = body.url ? 'url' : 'data';
    const info = await this.images.probe(bytes);
    if (!info?.contentType) throw validationFailed([{ path: at, message: 'not a picture we can read; send a JPEG, PNG or WebP' }]);
    if (info.width * info.height > IMAGE_MAX_PIXELS)
      throw validationFailed([{ path: at, message: `the picture is ${info.width}×${info.height}, more than ${IMAGE_MAX_PIXELS / 1_000_000} megapixels; send a smaller copy` }]);
    if (Math.max(info.width, info.height) < IMAGE_MIN_LONG_SIDE)
      throw validationFailed([{ path: at, message: `the picture is ${info.width}×${info.height}; its long side must be at least ${IMAGE_MIN_LONG_SIDE} pixels to stay sharp on a tablet` }]);

    // Every size is made before anything is stored, so a file that cannot be decoded is refused and leaves nothing behind.
    const sizes: Array<{ bytes: Uint8Array; width: number; height: number }> = [];
    try {
      for (const w of imageVariantWidths(info.width)) sizes.push(await this.sized(bytes, w));
    } catch (e) {
      if (!(e instanceof ImageUnreadable)) throw e;
      throw validationFailed([{ path: at, message: 'the picture could not be decoded (it may be cut short or damaged); send the file again' }]);
    }
    const variants: ImageVariant[] = sizes.map((v) => ({ width: v.width, height: v.height, bytes: v.bytes.byteLength }));
    try {
      await store.put(originalKey(sha256), bytes, info.contentType);
      for (const v of sizes) await store.put(variantKey(sha256, v.width), v.bytes, 'image/webp');
    } catch (e) {
      log.error('MEDIA_STORE_FAILED', 'could not store a picture', { id, sha256, cause: (e as Error).name, error: (e as Error).message });
      throw new AppError('DEPENDENCY_UNAVAILABLE', 'We could not store the picture just now. Try again.');
    }

    const record = { id, kind: 'image' as const, status: 'ready' as const, sha256, width: info.width, height: info.height, bytes: bytes.byteLength, contentType: info.contentType, variants, provenance: body.source, provider: null, providerRef: null, title: null, durationSec: null };
    if (!(await this.library.create(record, actor, now))) {
      const raced = await this.existing(id, sha256);
      if (raced) return toAdminMedia(raced);
    }
    log.info('MEDIA_IMPORTED', 'picture imported', { id, sha256, width: info.width, height: info.height, variants: variants.length, ms: Date.now() - started });
    return toAdminMedia((await this.library.byId(id))!);
  }

  async list(): Promise<AdminMedia[]> {
    return (await this.library.list(200)).map(toAdminMedia);
  }

  async get(id: string): Promise<AdminMedia> {
    const m = await this.library.byId(id);
    if (!m) throw new AppError('NOT_FOUND', `No media "${id}".`);
    return toAdminMedia(m);
  }

  /** A stored size of a ready picture, for the public route; null when there is no such picture or size. */
  async variant(sha256: string, width: number): Promise<StoredObject | null> {
    if (!this.store || !SHA.test(sha256) || !Number.isInteger(width)) return null;
    const m = await this.library.bySha(sha256);
    if (!m || m.kind !== 'image' || m.status !== 'ready' || !m.variants.some((v) => v.width === width)) return null;
    try {
      const found = await this.store.get(variantKey(sha256, width));
      if (!found) log.error('MEDIA_OBJECT_MISSING', 'a ready picture size is missing from the bucket', { id: m.id, sha256, width });
      return found;
    } catch (e) {
      log.error('MEDIA_READ_FAILED', 'could not read a stored picture', { sha256, width, cause: (e as Error).name, error: (e as Error).message });
      throw new AppError('DEPENDENCY_UNAVAILABLE', 'The picture could not be loaded just now.');
    }
  }

  /** The ready pictures among these files, by sha256 (sign-off and the connector's preview). */
  heldPictures(sha256s: string[]): Promise<HeldPicture[]> {
    return this.library.heldPictures(sha256s);
  }

  heldVideos(sha256s: string[]): Promise<HeldVideo[]> {
    return this.library.heldVideos(sha256s);
  }

  /**
   * One stored size. ADR-0008 §5: the tablet size (up to 1280 wide) weighs at most IMAGE_TABLET_BYTES, so quality steps
   * down until it fits; a size that still does not fit at the lowest step is kept, logged, and left to the topic budget.
   */
  private async sized(bytes: Uint8Array, width: number) {
    let v = await this.images.webp(bytes, width, QUALITY[0]!);
    for (const q of QUALITY.slice(1)) {
      if (v.width > 1280 || v.bytes.byteLength <= IMAGE_TABLET_BYTES) break;
      v = await this.images.webp(bytes, width, q);
    }
    if (v.width <= 1280 && v.bytes.byteLength > IMAGE_TABLET_BYTES) log.warn('MEDIA_SIZE_HEAVY', 'a picture size is over the tablet budget', { width: v.width, bytes: v.bytes.byteLength });
    return v;
  }

  /** The entry when this exact file is already under this id; CONFLICT when the id or the file is taken otherwise. */
  private async existing(id: string, sha256: string): Promise<MediaRecord | null> {
    const byId = await this.library.byId(id);
    if (byId) {
      if (byId.sha256 === sha256) return byId;
      throw new AppError('CONFLICT', `"${id}" already holds another file. A media id never changes its file; import this one under a new id.`);
    }
    const bySha = await this.library.bySha(sha256);
    if (bySha) throw new AppError('CONFLICT', `This file is already in the library as "${bySha.id}"; pin that one.`);
    return null;
  }

  private async bytesOf(body: ImportImageBody): Promise<Uint8Array> {
    if (body.data !== undefined) {
      const bytes = Buffer.from(body.data, 'base64');
      if (bytes.byteLength > IMAGE_MAX_BYTES) throw validationFailed([{ path: 'data', message: 'a picture is at most 8 MB' }]);
      return bytes;
    }
    const url = new URL(body.url!);
    const problem = importUrlProblem(url);
    if (problem) throw validationFailed([{ path: 'url', message: `${problem}; give the picture file's public https address, or send the picture as data` }]);
    try {
      return await this.remote.fetch(url, { maxBytes: IMAGE_MAX_BYTES, refuse: importUrlProblem });
    } catch (e) {
      if (!(e instanceof RemoteFileFailure)) throw e;
      log.warn(e.code, 'could not fetch a picture', { host: url.hostname, error: e.message });
      if (e.code === 'REMOTE_TOO_LARGE') throw validationFailed([{ path: 'url', message: 'a picture is at most 8 MB' }]);
      if (e.code === 'REMOTE_REFUSED') throw validationFailed([{ path: 'url', message: `the source would not give us the picture: ${e.message}` }]);
      throw new AppError('DEPENDENCY_UNAVAILABLE', 'The picture source did not answer just now. Try again.');
    }
  }
}
