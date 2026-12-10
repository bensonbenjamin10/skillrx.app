import type { StoredPosition } from '../domain/model';

/** Port: where each doctor is in each topic. Implemented by positions.repository.ts. */
export interface Positions {
  find(doctorId: string, topicSlug: string): Promise<StoredPosition | null>;
  /** Saves `p` only if it is newer (by `at`) than the stored one, atomically; returns what is stored afterwards. */
  save(doctorId: string, topicSlug: string, p: StoredPosition, now: Date): Promise<StoredPosition>;
}
export const POSITIONS = Symbol('POSITIONS');
