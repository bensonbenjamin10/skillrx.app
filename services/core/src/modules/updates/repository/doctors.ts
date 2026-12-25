import type { StoredQuestion } from '../domain/model';

export type AskReserved = 'counted' | 'again' | 'limited' | 'used';
export type QuestionKept = { kind: 'kept'; question: StoredQuestion } | { kind: 'taken' } | { kind: 'limited' };

/** Port: what doctors do with updates: saves, asks of Rx (counted, never kept), questions for a reviewing doctor. */
export interface UpdateDoctors {
  savedIds(doctorId: string): Promise<string[]>;
  setSaved(doctorId: string, articleId: string, saved: boolean, now: Date): Promise<void>;
  /** The newest version of each of these the doctor opened, by the update's id. */
  opened(doctorId: string, articleIds: readonly string[]): Promise<Map<string, number>>;
  setOpened(doctorId: string, articleId: string, version: number, now: Date): Promise<void>;
  asked(doctorId: string, day: string): Promise<number>;
  /** Counts an ask against the day, under the doctor's lock. `again`: this id was counted moments ago (a lost reply, sent again). `used`: it was, but long before, or by someone else. */
  reserveAsk(a: { id: string; doctorId: string; articleId: string; day: string }, max: number, now: Date): Promise<AskReserved>;
  /** Gives an ask back: Rx did not answer it. */
  releaseAsk(doctorId: string, id: string): Promise<void>;
  /** Answered ones, and this doctor's own; oldest first. */
  questions(articleId: string, doctorId: string, max: number): Promise<StoredQuestion[]>;
  /** The same id again, or the same words of theirs still waiting, is the same question; more than `max` waiting is `limited`. */
  ask(q: { id: string; doctorId: string; articleId: string; words: string; byRx: boolean }, max: number, now: Date): Promise<QuestionKept>;
  takeBack(doctorId: string, id: string): Promise<void>;
  waiting(max: number): Promise<StoredQuestion[]>;
  /** `first`: it had no answer before this one. */
  answer(id: string, a: { words: string; by: string; adminId: string }, now: Date): Promise<{ question: StoredQuestion; first: boolean } | null>;
  /** Leaves a question that has no answer without one. False: there is none such. */
  close(id: string, adminId: string, now: Date): Promise<boolean>;
  /** Takes the waiting questions no reviewing doctor was told of, marking them told: two servers never tell of the same one. */
  takeUntold(now: Date): Promise<StoredQuestion[]>;
  /** Nobody could be told of these: the next round tries again. */
  untell(ids: readonly string[]): Promise<void>;
}
export const UPDATE_DOCTORS = Symbol('UPDATE_DOCTORS');
