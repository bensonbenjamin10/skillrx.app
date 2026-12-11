import type { CheckCounts, SendCounts } from '../domain/policy';

export interface DoctorRow {
  id: string;
  phoneE164: string;
  displayName: string | null;
  credentials: string | null;
  termsVersion: string | null;
}

export type Reservation = { ok: true; id: string } | { ok: false; refusal: string };
export type CheckReservation<R> = { ok: true; id: string; counts: CheckCounts } | { ok: false; refusal: R };
export type CheckOutcomeRow = 'approved' | 'expired';

/** Port: doctors and the code-send log. Implemented by accounts.repository.ts. */
export interface Accounts {
  /** The doctor with this phone, created if new, with the accepted terms recorded either way. */
  signIn(phone: string, termsVersion: string, now: Date): Promise<DoctorRow & { isNew: boolean }>;
  findById(id: string): Promise<DoctorRow | null>;
  /** Sets what the doctor asked to be called; null if there is no such doctor. */
  setDisplayName(id: string, displayName: string): Promise<DoctorRow | null>;
  /** Sets or clears the doctor's credentials; null if there is no such doctor. */
  setCredentials(id: string, credentials: string | null): Promise<DoctorRow | null>;
  /**
   * Counts recent sends and, if `decide` allows, records this one, atomically per phone and per IP key, so parallel
   * requests cannot all pass the same count. The send is recorded before the vendor is called.
   */
  reserveSend(phone: string, ipKey: string, channel: string, now: Date, decide: (c: SendCounts) => string | null): Promise<Reservation>;
  /** Un-records a reservation whose send certainly failed. */
  releaseSend(id: string): Promise<void>;
  /**
   * Counts this phone's tries at its code (since its latest sign-in, inside `windowStart`), this source's share of them,
   * and this IP's checks in the last hour; if `decide` allows, records this try as wrong, atomically per phone and IP.
   */
  reserveCheck<R>(
    phone: string,
    ipKey: string,
    now: Date,
    windowStart: Date,
    decide: (c: CheckCounts) => R | null,
  ): Promise<CheckReservation<R>>;
  /** Records what the vendor said about a reserved try. */
  settleCheck(id: string, outcome: CheckOutcomeRow): Promise<void>;
  /** Un-records a try the vendor never judged (it could not be reached). */
  releaseCheck(id: string): Promise<void>;
  /** Deletes code sends and checks made before `before`. Returns how many rows went. */
  purgeCodeLog(before: Date): Promise<number>;
  /** The channel of this phone's latest send since `since` that no sign-in has used yet, if any. */
  lastUnusedChannel(phone: string, since: Date): Promise<string | null>;
}
export const ACCOUNTS = Symbol('ACCOUNTS');
