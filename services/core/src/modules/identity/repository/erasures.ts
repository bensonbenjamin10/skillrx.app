export type ErasureState = 'pending' | 'erasing' | 'finished';

/** A request to delete an account (`identity.erasures`). Ids and dates only. */
export interface Erasure {
  doctorId: string;
  requestId: string;
  requestedAt: Date;
  dueOn: string;
  eraseAfter: Date;
  state: ErasureState;
  erasingSince: Date | null;
  requestedBy: 'doctor' | 'admin';
  finishedAt: Date | null;
}

export interface NewErasure {
  doctorId: string;
  requestId: string;
  requestedAt: Date;
  dueOn: string;
  eraseAfter: Date;
  requestedBy: 'doctor' | 'admin';
  adminId: string | null;
}

/**
 * What the start of an erasure did. `begun`: the doctor's row and their sign-in logs are gone, the number is free.
 * `held`: the account holds duties now (an admin), nothing changed. `not_due`: no pending request that is due (it was
 * kept meanwhile, or another process began it).
 */
export type Begin = 'begun' | 'held' | 'not_due';

/**
 * `gone`: the erasure has started or finished, there is nothing left to keep. `theirs`: asked to withdraw only an
 * admin's request, and the one that stands is the doctor's own.
 */
export type Kept = 'kept' | 'none' | 'gone' | 'theirs';

/** Port: requests to delete an account, and the start of an erasure. Implemented by erasures.repository.ts. */
export interface Erasures {
  find(doctorId: string): Promise<Erasure | null>;
  /** Which of these doctors have an open request (pending or erasing). */
  openAmong(doctorIds: readonly string[]): Promise<Set<string>>;
  /**
   * Records the request and ends every session of the doctor, in one transaction; `created: false` and nothing else
   * when a request already stands (it is answered as it is). Null when there is no such doctor and no request.
   * Refresh tokens are deleted under every family's lock, so a refresh in flight ends first and its next token goes
   * with the rest.
   */
  request(e: NewErasure): Promise<{ erasure: Erasure; created: boolean } | null>;
  /**
   * Deletes the doctor's pending request, under its row lock: of a Keep and the start of the erasure, one wins.
   * `only: 'admin'` withdraws it only if an admin made it.
   */
  keep(doctorId: string, only?: 'admin'): Promise<Kept>;
  /** Pending requests whose time has come, oldest first, leaving out `except` (those this tick already tried). */
  due(now: Date, limit: number, except?: readonly string[]): Promise<Erasure[]>;
  /**
   * Starts one erasure, in one transaction under the request's row lock: if `duties(phone)` says the account may not
   * go, nothing changes; else the request turns `erasing`, the sign-in logs of the number are deleted, and the
   * doctor's row is deleted (refresh tokens go with it).
   */
  begin(doctorId: string, now: Date, duties: (phoneE164: string) => boolean): Promise<Begin>;
  /** Erasures begun at or before `before` and not finished: due for their second pass. Oldest first. */
  awaitingSecondPass(before: Date, limit: number): Promise<Erasure[]>;
  finish(doctorId: string, now: Date): Promise<void>;
  /** For admins: every request not finished, earliest date first, then those finished since `finishedSince`, latest first. */
  list(finishedSince: Date, limit: number): Promise<Erasure[]>;
  /** Runs `fn` while holding the deletion tick's lock; false, without running it, when another process holds it. */
  withTickLock(fn: () => Promise<void>): Promise<boolean>;
}
export const ERASURES = Symbol('ERASURES');
