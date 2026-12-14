import type { StoredListenPlace } from '../domain/listen-place';

/** Port: where each doctor stopped listening to each note (R1-25 P5). Implemented by listen-places.repository.ts. */
export interface ListenPlaces {
  find(doctorId: string, topicSlug: string): Promise<StoredListenPlace | null>;
  /** Saves `p` only if it is newer (by `at`) than the stored one, atomically; returns what is stored afterwards. */
  save(doctorId: string, topicSlug: string, p: StoredListenPlace, now: Date): Promise<StoredListenPlace>;
}
export const LISTEN_PLACES = Symbol('LISTEN_PLACES');
