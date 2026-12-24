import type { AnswerSource, AttemptPhase, Confidence, OptionKey, RecallChannel, RecallRating, Span } from '@skillrx/contracts';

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
  /** Tap, or voice (a check answered aloud in Listen, always `unasked`: R1-25 P5). */
  source: AnswerSource;
  correct: boolean;
  /** The right option when it was graded (null only on answers recorded before it was kept). */
  correctOption: OptionKey | null;
  counted: boolean;
  answeredAt: Date;
}

/** `residencyYear`: a resident's year as they answer (R1-270); null for everyone else. */
export type NewAttempt = Omit<StoredAttempt, 'counted'> & { residencyYear: number | null };

/** A counted answer to an in-note question, as a reading state needs it (domain/shelf.ts). */
export type CountedCheck = Pick<StoredAttempt, 'topicSlug' | 'questionId' | 'correct' | 'correctOption'>;
/** A counted answer of either phase, with when it was given and what it was graded against. */
export type CountedAnswer = Pick<StoredAttempt, 'topicSlug' | 'questionId' | 'phase' | 'correct' | 'correctOption' | 'answeredAt'>;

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
  /** The note's sections (its top-level headings: the reader's "In this note"), content's `sectionIds`. */
  sectionIds: string[];
  /** The blocks that count as the end of the note at some depth (content's `endBlockIds`). */
  endBlockIds: string[];
  checkIds: string[];
  /** The block showing each quick check, in `checkIds` order. */
  checkBlockIds: string[];
  warmup: string[];
  /** Rule L9: where each warm-up question comes back, and the block that asks it there (content's `warmupPlaces`). */
  warmupPlaces: Array<{ questionId: string; returnAfterBlockId: string; inNoteBlockId: string | null }>;
  questions: Array<{ id: string; options: OptionKey[]; correct: OptionKey; teaches: string[] }>;
  /** The note's active lessons and their step ids (content's `lessons`). */
  lessons: Array<{ blockId: string; stepIds: string[] }>;
}

/** A doctor's run through one active lesson, as stored (ADR-0012 §3). */
export interface StoredLessonRun {
  blockId: string;
  topicVersion: number;
  /** The lesson's step ids, in order, as the run was saved. */
  stepIds: string[];
  stepId: string;
  outcomes: Record<string, string>;
  finishedAt: Date | null;
  at: Date;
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
  sourceKind: 'block' | 'card' | 'question' | 'concept';
  sourceId: string;
  priority: number;
  front: Span[];
  back: Span[];
  picked: OptionKey | null;
  sure: boolean | null;
  /** A question card: the answer key it was made against and the picked option's text (null on other cards). */
  correctOption: OptionKey | null;
  optionKeys: OptionKey[] | null;
  pickedText: Span[] | null;
  /** A note's card: its source block's type when it was made (null on a question card, and on cards made before R1-104). */
  blockType: string | null;
  step: number;
  dueOn: string;
  /** Set aside by the doctor: never asked while set. */
  suspendedAt: Date | null;
  /** Retired by the server (a corrected key made the pick right): never asked again. */
  retiredAt: Date | null;
  createdAt: Date;
  seq: number;
  /** Ratings given over the card's life (left out by fakes that do not need it). */
  reviews?: number;
}
export type NewCard = Omit<StoredCard, 'id' | 'step' | 'createdAt' | 'seq' | 'suspendedAt' | 'retiredAt'>;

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
