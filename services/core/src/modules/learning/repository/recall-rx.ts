import type { RecallRating } from '@skillrx/contracts';
import type { RxVerdict } from '../domain/rx';

/** Rx's check of a typed answer, as stored (`verdict` null when Rx could not check: `failure` says why). */
export interface StoredCheck {
  id: string;
  doctorId: string;
  cardId: string;
  sessionId: string;
  answer: string;
  angle: boolean;
  verdict: RxVerdict | null;
  suggested: RecallRating | null;
  line: string | null;
  whySlips: string | null;
  failure: string | null;
  createdAt: Date;
}

export interface StoredAngle {
  cardId: string;
  topicVersion: number;
  stem: string;
  page: string | null;
}

/** Port: Rx's checks, angles and session notes. Implemented by recall-rx.repository.ts. */
export interface RecallRx {
  checkById(id: string): Promise<StoredCheck | null>;
  /** Records a check once by its id; a check already there (a retry or a race) is returned instead. */
  saveCheck(c: Omit<StoredCheck, 'createdAt'>): Promise<StoredCheck>;
  /** The doctor's earlier answers to this card that Rx found close or not yet and they did not then rate Got it, newest first. */
  priorMisses(doctorId: string, cardId: string, limit: number): Promise<string[]>;
  /** How many checks the doctor made since `since` (the daily limit). */
  checksSince(doctorId: string, since: Date): Promise<number>;
  /** The checks in a session (the done screen's slips). */
  sessionChecks(doctorId: string, sessionId: string): Promise<StoredCheck[]>;
  angle(cardId: string, topicVersion: number): Promise<StoredAngle | null>;
  /** Keeps the first angle made for a card and version; a second one made at the same time loses to it. */
  saveAngle(a: StoredAngle & { doctorId: string; model: string }): Promise<StoredAngle>;
  sessionNote(sessionId: string, slips: string): Promise<string | null>;
  saveSessionNote(sessionId: string, slips: string, doctorId: string, line: string): Promise<string>;
}
export const RECALL_RX = Symbol('RECALL_RX');
