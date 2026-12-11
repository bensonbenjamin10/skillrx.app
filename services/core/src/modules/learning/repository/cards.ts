import type { RecallChannel, RecallRating } from '@skillrx/contracts';
import type { NewCard, StoredCard, StoredRecallAnswer, StoredSession } from '../domain/model';
import type { Scheduled } from '../domain/recall';

/** What a rating does, decided by the service from the card and the session as they stand under the session's lock. */
export type Decide = (card: StoredCard, session: StoredSession, timesQueued: number) => Scheduled;

export type RateResult =
  | { kind: 'rated'; answer: StoredRecallAnswer; remaining: number }
  /** The answer id was already recorded (a retry, or a race of the same retry): that record, whoever it belongs to. */
  | { kind: 'replay'; answer: StoredRecallAnswer }
  | { kind: 'noSession' }
  | { kind: 'noCard' }
  | { kind: 'notWaiting' };

export interface RateInput {
  answerId: string;
  doctorId: string;
  sessionId: string;
  cardId: string;
  rating: RecallRating;
  channel: RecallChannel;
  now: Date;
}

/** Port: a doctor's cards and recall sessions. Implemented by cards.repository.ts. */
export interface Cards {
  /**
   * Makes a card once per (doctor, topic, source). A card already there is left as it is, unless this one has a
   * stronger reason (lower priority): then it takes this one's priority, faces, pick, and the earlier due day, and goes
   * back to the first rung.
   */
  make(card: NewCard): Promise<void>;
  /** The doctor's cards due on or before `date`, in recall order (priority, due day, made), at most `limit`. */
  due(doctorId: string, date: string, limit: number): Promise<StoredCard[]>;
  /** The doctor's cards by id (only theirs). */
  byIds(doctorId: string, ids: readonly string[]): Promise<StoredCard[]>;
  /** How many cards the doctor has, and how many are due on or before `date`. */
  count(doctorId: string, date: string): Promise<{ total: number; due: number }>;
  /** The doctor's session for a reading day, or null. */
  session(doctorId: string, date: string): Promise<StoredSession | null>;
  /** A session by id, only if it is the doctor's. */
  sessionById(doctorId: string, id: string): Promise<StoredSession | null>;
  /** Opens the day's session with this queue; if one was opened meanwhile, that one (one session per doctor and day). */
  openSession(doctorId: string, date: string, queue: readonly string[]): Promise<StoredSession>;
  /** Ratings given per card in a session. */
  rated(sessionId: string): Promise<Map<string, number>>;
  /** A rating by its id, whoever gave it. */
  answerById(id: string): Promise<StoredRecallAnswer | null>;
  /**
   * Records a rating in one transaction under the session's row lock: the session must be the doctor's, the card the
   * doctor's and waiting in the session; then the card is rescheduled (`decide`), the rating stored, and the card
   * appended to the queue when it comes back today.
   */
  rate(input: RateInput, decide: Decide): Promise<RateResult>;
}
export const CARDS = Symbol('CARDS');
