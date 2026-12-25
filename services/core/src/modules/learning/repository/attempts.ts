import type { AttemptPhase, OptionKey } from '@skillrx/contracts';
import type { PickTally } from '../domain/others';
import type { CountedAnswer, CountedCheck, NewAttempt, StoredAttempt } from '../domain/model';

/** Port: a doctor's answers. Implemented by attempts.repository.ts. */
export interface Attempts {
  /** An answer by its id, whoever it belongs to. */
  byId(id: string): Promise<StoredAttempt | null>;
  /**
   * Records an answer once per id. The first answer per (doctor, topic, question, phase), in any version, is counted;
   * any later one is practice. An id already recorded returns that record unchanged (a retry or a re-sync), whoever it belongs to:
   * the service refuses one that is not the caller's.
   */
  record(a: NewAttempt): Promise<StoredAttempt>;
  /** The counted answers in a topic, every version, oldest first (one per question and phase). */
  counted(doctorId: string, topicSlug: string): Promise<StoredAttempt[]>;
  /** The doctor's counted answers to in-note questions in every topic (one query; only what a reading state needs). */
  countedChecks(doctorId: string): Promise<CountedCheck[]>;
  /** The topics where the doctor has a counted wrong answer, in the warm-up or the note. */
  missedTopics(doctorId: string): Promise<string[]>;
  /** The doctor's counted answers in these topics, warm-up and in-note, with when each was given and its key (a saved question's standing, a concept's record). */
  countedIn(doctorId: string, topicSlugs: readonly string[]): Promise<CountedAnswer[]>;
  /** True when the doctor already has the counted answer to this question in this phase (any version). */
  hasCounted(doctorId: string, topicSlug: string, questionId: string, phase: AttemptPhase): Promise<boolean>;
  /** How many practice (not counted) answers the doctor recorded since `since` (server time), every topic. */
  practiceSince(doctorId: string, since: Date): Promise<number>;
  /** Wrong answers per question (counted and practice, every version). */
  misses(doctorId: string, topicSlug: string): Promise<Record<string, number>>;
  /**
   * What doctors picked on these questions (R1-271): each doctor's earliest counted answer to a question, in the warm-up
   * or the note, so none was given after its answer was shown;
   * only answers graded against the question's `correct` option now, as `stillApplies` does for the doctor's own. `year`: those who answered in that year of residency.
   */
  picks(topicSlug: string, questions: readonly { id: string; correct: OptionKey }[], year: number | null): Promise<PickTally[]>;
}
export const ATTEMPTS = Symbol('ATTEMPTS');
