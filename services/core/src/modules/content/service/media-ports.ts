/**
 * The media library's ports (ADR-0008 §4). Content owns the rules; the bytes live behind these, so the bucket, the image
 * library and the fetch of an open-licence original are each one adapter (services/core/src/adapters), swapped by config.
 */

/** Object storage: one private bucket, keys like `media/<sha256>/original`. */
export const OBJECT_STORE = Symbol('OBJECT_STORE');

export interface StoredObject {
  bytes: Uint8Array;
  contentType: string;
}

/**
 * Typed failures. UNAVAILABLE: network or a 5xx (worth a retry). REJECTED: the store refused our request (keys, bucket).
 * CORS_UNSUPPORTED: the store does not implement the bucket CORS calls (501 NotImplemented; R1-182's boot check only).
 */
export class StorageFailure extends Error {
  constructor(
    readonly code: 'STORAGE_UNAVAILABLE' | 'STORAGE_REJECTED' | 'STORAGE_CORS_UNSUPPORTED',
    message: string,
  ) {
    super(message);
    this.name = 'StorageFailure';
  }
}

export interface ObjectStore {
  /** Writes the object (overwriting is harmless: keys are content-addressed). */
  put(key: string, bytes: Uint8Array, contentType: string): Promise<void>;
  /** The object, or null when there is none. */
  get(key: string): Promise<StoredObject | null>;
  /** Deletes the object; deleting one that is not there is not an error. Listen's sweep and retired voices use it. */
  delete(key: string): Promise<void>;
  /**
   * A link that GETs the object straight from the bucket (Range requests too) for `expiresInSec` seconds, signed so it
   * opens that one object and nothing else; null when this store cannot sign one (the in-memory bucket). Listen's audio
   * route answers a 302 to it, so the bytes never pass through the API.
   */
  signedGetUrl(key: string, expiresInSec: number): Promise<string | null>;
}

/** The image library: reads a picture's size and makes WebP sizes of it. */
export const IMAGE_TOOLS = Symbol('IMAGE_TOOLS');

export interface ImageInfo {
  /** Pixel size as displayed (EXIF orientation applied). */
  width: number;
  height: number;
  /** `image/jpeg`, `image/png` or `image/webp`; null for anything else (refused). */
  contentType: string | null;
}

export interface ImageTools {
  /** The picture's size and type from its header (nothing decoded); null when the bytes are not a picture it can read. */
  probe(bytes: Uint8Array): Promise<ImageInfo | null>;
  /**
   * A WebP `width` pixels wide (never wider than the original), upright, without metadata, at `quality` (1–100).
   * Throws `ImageUnreadable` when the file cannot be decoded (truncated, corrupt, too many pixels).
   */
  webp(bytes: Uint8Array, width: number, quality: number): Promise<{ bytes: Uint8Array; width: number; height: number }>;
}

export class ImageUnreadable extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ImageUnreadable';
  }
}

/** Fetches an original over https from a public address. The service says what a url must look like; the adapter guards where it leads. */
export const REMOTE_FILES = Symbol('REMOTE_FILES');

export class RemoteFileFailure extends Error {
  constructor(
    readonly code: 'REMOTE_UNAVAILABLE' | 'REMOTE_REFUSED' | 'REMOTE_TOO_LARGE',
    message: string,
  ) {
    super(message);
    this.name = 'RemoteFileFailure';
  }
}

export interface RemoteFiles {
  /**
   * The body of `url`, at most `maxBytes`. `refuse` is asked for the url and for each redirect's: a reason stops the
   * fetch there (REMOTE_REFUSED with that reason). The adapter connects only to public addresses.
   */
  fetch(url: URL, opts: { maxBytes: number; refuse: (url: URL) => string | null }): Promise<Uint8Array>;
}
