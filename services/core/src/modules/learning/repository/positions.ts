import type { StoredPosition } from '../domain/model';

/** Port: where each doctor is in each topic. Implemented by positions.repository.ts. */
export interface Positions {
  find(doctorId: string, topicSlug: string): Promise<StoredPosition | null>;
  /** Where the doctor is in every note they opened: the topic, the saved block and when it was saved (one query). */
  places(doctorId: string): Promise<Array<{ topicSlug: string; blockId: string; at: Date }>>;
  /** Saves `p` only if it is newer (by `at`) than the stored one, atomically; returns what is stored afterwards. */
  save(doctorId: string, topicSlug: string, p: StoredPosition, now: Date): Promise<StoredPosition>;
  /** Sets the furthest block reached and its clock (the row exists: called after `save`). */
  reach(doctorId: string, topicSlug: string, furthestBlockId: string, furthestAt: Date): Promise<void>;
}
export const POSITIONS = Symbol('POSITIONS');
