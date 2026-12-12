import type { RxAnswer, RxNotInNote, RxReading } from '@skillrx/contracts';

export type AskState = 'pending' | 'answer' | 'notInNote' | 'failed';

/** A doctor's question to Rx, as stored. `reply` is the answer or the not-in-note reply as sent to the app. */
export interface StoredAsk {
  id: string;
  doctorId: string;
  /** The doctor's reading day the ask counts against. */
  day: string;
  question: string;
  topicSlug: string | null;
  topicTitle: string | null;
  topicVersion: number | null;
  anchorBlock: string | null;
  anchorPart: string | null;
  anchorCell: number | null;
  anchorFrom: number | null;
  anchorTo: number | null;
  parentId: string | null;
  state: AskState;
  /** The typed code of why it failed (a model failure, or abandoned by a restart). */
  failure: string | null;
  reading: RxReading[];
  reply: RxAnswer | RxNotInNote | null;
  checkQuestionId: string | null;
  checkBlock: string | null;
  reportedAt: Date | null;
  reportReason: string | null;
  createdAt: Date;
  answeredAt: Date | null;
}

export type NewAsk = Pick<StoredAsk, 'id' | 'doctorId' | 'day' | 'question' | 'topicSlug' | 'topicTitle' | 'topicVersion' | 'anchorBlock' | 'anchorPart' | 'anchorCell' | 'anchorFrom' | 'anchorTo' | 'parentId' | 'reading' | 'checkQuestionId' | 'checkBlock'>;

/**
 * What counts against a doctor's day: answers and not-in-note replies, and asks still being answered. A failed ask
 * does not, nor one left pending since before `staleBefore` (its process stopped: it will never be answered).
 */
export interface DayBudget {
  max: number;
  /** Every ask of the day, failed and stopped ones too: what bounds free tries when Rx keeps failing or is stopped. */
  attemptsMax: number;
  staleBefore: Date;
  /** Asks of this doctor made before this are deleted as the new one is reserved (the 90-day keep). */
  purgeBefore: Date;
}

/** What opening questions are made for: a block or one part of it, of one live version, at one depth ('' for none). */
export interface OpenersKey {
  topicSlug: string;
  topicVersion: number;
  blockId: string;
  part: string;
  segment: string;
}

/** `existing`: this id was asked before (by anyone); the caller decides whether it is a replay. */
export type Reserved = { kind: 'reserved'; ask: StoredAsk } | { kind: 'existing'; ask: StoredAsk } | { kind: 'limited' };

/** Port: asks to Rx and the shared opening questions. Implemented by rx-asks.repository.ts. */
export interface RxAsks {
  /**
   * Reserves the ask as `pending` if the doctor's day has room, counted and written under one per-doctor lock, so asks
   * sent at once never pass the limit together and one id is asked once.
   */
  reserve(ask: NewAsk, now: Date, budget: DayBudget): Promise<Reserved>;
  byId(id: string): Promise<StoredAsk | null>;
  /** How many of the doctor's asks count against `day`. */
  used(doctorId: string, day: string, staleBefore: Date): Promise<number>;
  /** Ends a pending ask. False when it was no longer pending (answered or failed meanwhile): nothing is written. */
  finish(id: string, end: { state: Exclude<AskState, 'pending'>; reply: RxAnswer | RxNotInNote | null; failure: string | null }, now: Date): Promise<boolean>;
  /** Stop: ends the doctor's own pending ask as failed (`RX_CANCELLED`). Returns the ask as it now is; null: not theirs. */
  cancel(id: string, doctorId: string, now: Date): Promise<StoredAsk | null>;
  /** Marks the doctor's own answered ask as reported, once: a second report keeps the first. Null: no such answered ask of theirs. */
  report(id: string, doctorId: string, reason: string | null, now: Date): Promise<Date | null>;
  /** Reported asks, newest report first. */
  reported(limit: number): Promise<StoredAsk[]>;
  openers(key: OpenersKey): Promise<string[] | null>;
  /** Keeps the questions for this line, and drops those of the note's older versions. */
  saveOpeners(key: OpenersKey, suggestions: string[]): Promise<void>;
}
export const RX_ASKS = Symbol('RX_ASKS');
