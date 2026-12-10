import type { NewAttempt, StoredAttempt } from '../domain/model';

/** Port: a doctor's answers. Implemented by attempts.repository.ts. */
export interface Attempts {
  /**
   * Records an answer once per id. The first answer per (doctor, topic, version, question, phase) is counted; any later
   * one is practice. An id already recorded returns that record unchanged (a retry or a re-sync), whoever it belongs to:
   * the service refuses one that is not the caller's.
   */
  record(a: NewAttempt): Promise<StoredAttempt>;
  /** The counted answers of one version, oldest first. */
  counted(doctorId: string, topicSlug: string, version: number): Promise<StoredAttempt[]>;
  /** Wrong answers per question (counted and practice, every version). */
  misses(doctorId: string, topicSlug: string): Promise<Record<string, number>>;
}
export const ATTEMPTS = Symbol('ATTEMPTS');
