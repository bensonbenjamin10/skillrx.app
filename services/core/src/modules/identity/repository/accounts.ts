import type { AdChange } from '../domain/ad-measurement';
import type { CheckCounts, SendCounts } from '../domain/policy';

export interface DoctorRow {
  id: string;
  phoneE164: string;
  displayName: string | null;
  credentials: string | null;
  termsVersion: string | null;
  /** Ad measurement: the account's choice now (ADR-0023). */
  adMeasurement: boolean;
}

export type Reservation = { ok: true; id: string } | { ok: false; refusal: string };
/** `noCode`: no code was sent to the phone in the window (since its latest sign-in), so there is nothing to check. */
export type CheckReservation<R> = { ok: true; id: string; counts: CheckCounts } | { ok: false; refusal: R } | { ok: false; noCode: true };

/**
 * Thrown by a reservation that could not take its phone or IP lock within the lock timeout: a burst on one phone or
 * network. The service answers RATE_LIMITED; it is never an INTERNAL.
 */
export class ReservationBusy extends Error {
  constructor() {
    super('a send or check reservation timed out waiting for its lock');
    this.name = 'ReservationBusy';
  }
}
export type CheckOutcomeRow = 'approved' | 'expired';

/** Port: doctors and the code-send log. Implemented by accounts.repository.ts. */
export interface Accounts {
  /**
   * The doctor with this phone, created if new, with the accepted terms recorded either way. Ad measurement, in the
   * same transaction: a new account starts with `ad.ifNew` and its row; an account that exists is turned off, with
   * the `ad.turnOff` row, only if that is given and the account is on. The answer carries the value after that.
   */
  signIn(phone: string, termsVersion: string, now: Date, ad: { ifNew: AdChange; turnOff: AdChange | null }): Promise<DoctorRow & { isNew: boolean }>;
  /**
   * Sets the account's ad measurement choice and, only when the value changed, adds the row. The doctor after it
   * and whether anything changed, or null if there is no such doctor.
   */
  setAdMeasurement(id: string, change: AdChange): Promise<{ doctor: DoctorRow; changed: boolean } | null>;
  findById(id: string): Promise<DoctorRow | null>;
  findByPhone(phoneE164: string): Promise<DoctorRow | null>;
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
   * Refuses with `noCode`, recording nothing, when no code was sent to the phone since `windowStart` and its latest
   * sign-in. Otherwise counts this phone's tries since its latest send, this source's tries in the window (since the
   * latest sign-in), and this IP's checks in the last hour; if `decide` allows, records this try as wrong, atomically
   * per phone and IP. Throws `ReservationBusy` when a lock is not had within the lock timeout (as does `reserveSend`).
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
