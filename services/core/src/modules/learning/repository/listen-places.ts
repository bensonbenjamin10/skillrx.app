import type { StoredListenPlace } from '../domain/listen-place';

/** Port: where each doctor stopped listening to each note (R1-25 P5). Implemented by listen-places.repository.ts. */
export interface ListenPlaces {
  find(doctorId: string, topicSlug: string): Promise<StoredListenPlace | null>;
  /** Every note the doctor listened to and where they are in it (one query; Today's line and the Library's shelf, P7). */
  all(doctorId: string): Promise<Array<{ topicSlug: string; place: StoredListenPlace }>>;
  /**
   * Saves `p` only if it is newer (by `at`) than the stored one, atomically; returns what is stored afterwards. An end
   * already stored for the same version is kept when `p` has none.
   */
  save(doctorId: string, topicSlug: string, p: StoredListenPlace, now: Date): Promise<StoredListenPlace>;
  /** Marks the stored place the end (`finished_at` = now), only while it is still in `topicVersion` on `sentenceId`. */
  end(doctorId: string, topicSlug: string, topicVersion: number, sentenceId: string, now: Date): Promise<void>;
}
export const LISTEN_PLACES = Symbol('LISTEN_PLACES');
