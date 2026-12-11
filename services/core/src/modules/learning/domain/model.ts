import type { AttemptPhase, Confidence, OptionKey, RecallChannel, RecallRating, Span } from '@skillrx/contracts';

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

/** A doctor's recall card as stored (R1-07). `front`/`back` are pinned as made; `dueOn` is a reading day. */
export interface StoredCard {
  id: string;
  doctorId: string;
  topicSlug: string;
  topicVersion: number;
  sourceKind: 'block' | 'card' | 'question';
  sourceId: string;
  priority: number;
  front: Span[];
  back: Span[];
  picked: OptionKey | null;
  sure: boolean | null;
  step: number;
  dueOn: string;
  createdAt: Date;
}
export type NewCard = Omit<StoredCard, 'id' | 'step' | 'createdAt'>;

/** One day's recall session: the card ids in the order they are asked (a forgotten card appended again). */
export interface StoredSession {
  id: string;
  doctorId: string;
  localDate: string;
  queue: string[];
}

/** A rating as stored, with the schedule it produced. */
export interface StoredRecallAnswer {
  id: string;
  doctorId: string;
  sessionId: string;
  cardId: string;
  rating: RecallRating;
  channel: RecallChannel;
  dueOn: string;
  again: boolean;
  answeredAt: Date;
}
