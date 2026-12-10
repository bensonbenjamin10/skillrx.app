import type { SendCounts } from '../domain/policy';

export interface DoctorRow {
  id: string;
  phoneE164: string;
  displayName: string | null;
  credentials: string | null;
  termsVersion: string | null;
}

export type Reservation = { ok: true; id: string } | { ok: false; refusal: string };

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
  /** The channel of this phone's latest send since `since` that no sign-in has used yet, if any. */
  lastUnusedChannel(phone: string, since: Date): Promise<string | null>;
}
export const ACCOUNTS = Symbol('ACCOUNTS');
