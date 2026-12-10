import type { SendCounts } from '../domain/policy';

export interface DoctorRow {
  id: string;
  phoneE164: string;
  displayName: string | null;
  termsVersion: string | null;
}

/** Port: doctors and the code-send log. Implemented by accounts.repository.ts. */
export interface Accounts {
  /** The doctor with this phone, created if new, with the accepted terms recorded either way. */
  signIn(phone: string, termsVersion: string, now: Date): Promise<DoctorRow & { isNew: boolean }>;
  findById(id: string): Promise<DoctorRow | null>;
  recordSend(phone: string, ip: string, channel: string, now: Date): Promise<void>;
  countSends(phone: string, ip: string, now: Date): Promise<SendCounts>;
}
export const ACCOUNTS = Symbol('ACCOUNTS');
