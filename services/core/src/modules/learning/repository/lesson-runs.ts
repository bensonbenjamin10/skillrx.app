import type { StoredLessonRun } from '../domain/model';

/** Port: each doctor's runs through a topic's active lessons. Implemented by lesson-runs.repository.ts. */
export interface LessonRuns {
  list(doctorId: string, topicSlug: string): Promise<StoredLessonRun[]>;
  /** Saves `r` only if it is newer (by `at`) than the stored run, atomically; returns what is stored afterwards. */
  save(doctorId: string, topicSlug: string, r: StoredLessonRun, now: Date): Promise<StoredLessonRun>;
}
export const LESSON_RUNS = Symbol('LESSON_RUNS');
