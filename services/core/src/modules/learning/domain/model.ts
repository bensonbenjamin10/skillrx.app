import type { AttemptPhase, Confidence, OptionKey } from '@skillrx/contracts';

/** An answer as stored. `correct` was decided by the server when it was recorded. */
export interface StoredAttempt {
  id: string;
  doctorId: string;
  topicSlug: string;
  topicVersion: number;
  questionId: string;
  phase: AttemptPhase;
  chosen: OptionKey;
  confidence: Confidence;
  correct: boolean;
  /** The right option when it was graded (null only on answers recorded before it was kept). */
  correctOption: OptionKey | null;
  counted: boolean;
  answeredAt: Date;
}

export type NewAttempt = Omit<StoredAttempt, 'counted'>;

export interface StoredPosition {
  blockId: string;
  topicVersion: number;
  at: Date;
  /** The furthest block reached (domain/reach.ts) and when it last moved; null before the first reach is stored. */
  furthestBlockId?: string | null;
  furthestAt?: Date | null;
}

/** The part of a live topic's answer key learning needs (content's `LiveAnswerKey`, by shape). */
export interface AnswerKey {
  version: number;
  blockIds: string[];
  blockTypes: string[];
  /** The blocks that count as the end of the note at some depth (content's `endBlockIds`). */
  endBlockIds: string[];
  checkIds: string[];
  /** The block showing each quick check, in `checkIds` order. */
  checkBlockIds: string[];
  warmup: string[];
  questions: Array<{ id: string; options: OptionKey[]; correct: OptionKey; teaches: string[] }>;
}

/** A topic the doctor finished. */
export interface StoredCompletion {
  topicSlug: string;
  topicVersion: number;
  readingSeconds: number | null;
  completedAt: Date;
}
