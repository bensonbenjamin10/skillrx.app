import type { RecallChannel, RecallRating } from '@skillrx/contracts';
import type { NewCard, StoredCard, StoredRecallAnswer, StoredSession } from '../domain/model';
import type { Scheduled } from '../domain/recall';

/** What a rating does, decided by the service from the card and the session as they stand under the session's lock. */
export type Decide = (card: StoredCard, session: StoredSession, timesQueued: number) => Scheduled;

export type RateResult =
  /** Recorded. `pending`: the session's turns still to rate after this one (the service keeps the live-topic ones). */
  | { kind: 'rated'; answer: StoredRecallAnswer; pending: string[] }
  /** The answer id was already recorded (a retry, or a race of the same retry): that record, whoever it belongs to. */
  | { kind: 'replay'; answer: StoredRecallAnswer }
  /**
   * A late rating of an earlier day's session for a card already rated today, or waiting in today's session: nothing
   * is written, and the card as it stands is handed back.
   */
  | { kind: 'stale'; card: StoredCard; pending: string[] }
  | { kind: 'noSession' }
  | { kind: 'noCard' }
  /** The card is suspended by the doctor or retired by the server. */
  | { kind: 'heldBack' }
  | { kind: 'notWaiting' };

export interface RateInput {
  answerId: string;
  doctorId: string;
  sessionId: string;
  cardId: string;
  rating: RecallRating;
  channel: RecallChannel;
  /** The doctor's reading day now. */
  today: string;
  now: Date;
}

export interface DueQuery {
  doctorId: string;
  date: string;
  /** Only cards of these topics (the live ones); none matches nothing. */
  slugs: readonly string[];
  /** True: the note's own cards (priority 3); false: question cards. */
  notes: boolean;
  limit: number;
}

/** What Undo did with a concept card: deleted it, or refused (none of hers, not a saved concept card, already used). */
export type UndoResult = 'undone' | 'notFound' | 'notConcept' | 'used';

/** Port: a doctor's cards and recall sessions. Implemented by cards.repository.ts. */
export interface Cards {
  /**
   * Makes a card once per (doctor, topic, source). A card already there is left as it is, unless this one has a
   * stronger reason (lower priority): then it takes this one's priority, faces, pick, pinned key, and the earlier due
   * day, goes back to the first rung, and is no longer retired.
   */
  make(card: NewCard): Promise<void>;
  /**
   * Saves a concept card (R1-20b): one per doctor and concept (`source_id`), whatever note was its home. A card already
   * there takes the current home, version and faces (nothing else changes, not even a set-aside) and is `created: false`.
   */
  saveConcept(card: NewCard): Promise<{ id: string; created: boolean }>;
  /**
   * Deletes the doctor's concept card while it was never used: no rating (none stored, `reviews` 0), no report, no
   * check, and no recall session lists it. Under the card's row lock, so a rating cannot slip in between.
   */
  undoConcept(doctorId: string, id: string): Promise<UndoResult>;
  /** Of these concept slugs, the ones the doctor has a card for, with the note it is kept with (retired ones aside; a set-aside card still counts). */
  conceptsCarded(doctorId: string, slugs: readonly string[]): Promise<Map<string, string>>;
  /** The doctor's askable cards (not suspended, not retired) due on or before `date`, in recall order, at most `limit`. */
  due(q: DueQuery): Promise<StoredCard[]>;
  /** The topics the doctor has cards in (retired ones aside). */
  slugs(doctorId: string): Promise<string[]>;
  /** The doctor's cards by id (only theirs). */
  byIds(doctorId: string, ids: readonly string[]): Promise<StoredCard[]>;
  /** How many cards the doctor has (retired ones aside), and how many askable ones of `slugs` are due on or before `date`. */
  count(doctorId: string, date: string, slugs: readonly string[]): Promise<{ total: number; due: number }>;
  /** Retires a card (a corrected key made the pick right). */
  retire(id: string, now: Date): Promise<void>;
  /** Suspends or unsuspends the doctor's card; null when it is not theirs. */
  suspend(doctorId: string, id: string, suspended: boolean, now: Date): Promise<StoredCard | null>;
  /** The doctor's session for a reading day, or null. */
  session(doctorId: string, date: string): Promise<StoredSession | null>;
  /** A session by id, only if it is the doctor's. */
  sessionById(doctorId: string, id: string): Promise<StoredSession | null>;
  /** Opens the day's session with this queue; if one was opened meanwhile, that one (one session per doctor and day). */
  openSession(doctorId: string, date: string, queue: readonly string[]): Promise<StoredSession>;
  /** Ratings given per card in a session. */
  rated(sessionId: string): Promise<Map<string, number>>;
  /** The ratings recorded in a session, oldest first. */
  ratings(sessionId: string): Promise<Array<{ answerId: string; cardId: string; rating: RecallRating }>>;
  /** A rating by its id, whoever gave it. */
  answerById(id: string): Promise<StoredRecallAnswer | null>;
  /**
   * Records a rating in one transaction under the session's and the card's row locks: the session must be the
   * doctor's, the card the doctor's, askable and waiting in the session; a late rating of an earlier day's session for a
   * card rated today or waiting in today's session changes nothing (`stale`); else the card is rescheduled (`decide`),
   * the rating stored with today's reading day, and the card appended to the queue when it comes back today.
   */
  rate(input: RateInput, decide: Decide): Promise<RateResult>;
}
export const CARDS = Symbol('CARDS');
