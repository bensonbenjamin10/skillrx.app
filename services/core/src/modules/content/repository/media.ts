import type { HeldPicture, HeldVideo } from '@skillrx/contracts';
import type { MediaRecord } from '../domain/media';
import type { Actor } from './topics';

export const MEDIA = Symbol('MEDIA');

/** Port: the media library's rows. Implemented by media.repository.ts. */
export interface MediaLibrary {
  byId(id: string): Promise<MediaRecord | null>;
  bySha(sha256: string): Promise<MediaRecord | null>;
  /** Inserts a new entry with its audit row. False when the id or the sha256 is already taken (a race lost). */
  create(r: Omit<MediaRecord, 'createdAt' | 'updatedAt'>, actor: Actor, now: Date): Promise<boolean>;
  /** A video the host has finished preparing: `processing` → `ready`. */
  markReady(id: string, now: Date): Promise<void>;
  /** A video its host failed to prepare (a Stream cut whose encode failed): `processing` → `unavailable`. */
  markUnavailable(id: string, now: Date): Promise<void>;
  /** A cut that failed to encode, cut again: `unavailable` on `failedRef` → `processing` on `ref`. False when it had already moved on. */
  recut(id: string, failedRef: string, ref: string, now: Date): Promise<boolean>;
  /** Newest first. */
  list(limit: number): Promise<MediaRecord[]>;
  /** The ready pictures among these files (by sha256), with the size, licence and credit they were imported with. */
  heldPictures(sha256s: string[]): Promise<HeldPicture[]>;
  /** The videos among these manifest hashes, whatever their status, with the length, licence and credit they were imported with. */
  heldVideos(sha256s: string[]): Promise<HeldVideo[]>;
}
