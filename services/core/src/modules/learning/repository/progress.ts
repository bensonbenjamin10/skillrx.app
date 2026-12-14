import type { StoredCompletion } from '../domain/model';

/** Port: the topics a doctor finished, and the days they were active. Implemented by progress.repository.ts. */
export interface Progress {
  completion(doctorId: string, topicSlug: string): Promise<StoredCompletion | null>;
  /**
   * Records the doctor's first finish of a topic; a later finish changes nothing. Returns the finish as stored, and
   * whether this call recorded it.
   */
  complete(doctorId: string, c: StoredCompletion): Promise<{ completion: StoredCompletion; inserted: boolean }>;
  /** Every topic the doctor finished, oldest first. */
  completions(doctorId: string): Promise<StoredCompletion[]>;
  /** Whether the doctor has finished any topic. */
  anyCompletion(doctorId: string): Promise<boolean>;
  /**
   * The reading days (they turn at 4 am in time zone `tz`) from `from` to `to` (inclusive, YYYY-MM-DD) on which the
   * doctor answered a question, moved their place in a note, or finished a topic.
   */
  activeDates(doctorId: string, tz: string, from: string, to: string): Promise<string[]>;
}
export const PROGRESS = Symbol('PROGRESS');
