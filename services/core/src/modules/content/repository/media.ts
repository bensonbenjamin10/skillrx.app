import type { PictureAsset } from '@skillrx/contracts';
import type { MediaRecord } from '../domain/media';
import type { Actor } from './topics';

export const MEDIA = Symbol('MEDIA');

/** Port: the media library's rows. Implemented by media.repository.ts. */
export interface MediaLibrary {
  byId(id: string): Promise<MediaRecord | null>;
  bySha(sha256: string): Promise<MediaRecord | null>;
  /** Inserts a new entry with its audit row. False when the id or the sha256 is already taken (a race lost). */
  create(r: Omit<MediaRecord, 'createdAt' | 'updatedAt'>, actor: Actor, now: Date): Promise<boolean>;
  /** Newest first. */
  list(limit: number): Promise<MediaRecord[]>;
  /** Which of these pictures the library holds ready at exactly that size, as `pictureKey`s. */
  heldPictures(assets: PictureAsset[]): Promise<Set<string>>;
}
