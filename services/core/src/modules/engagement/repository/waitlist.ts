/**
 * A request counted, or refused: whose share was used up. A join counts against its address and the day (`all`, the
 * day's count after it), a leave against its address alone (`leave`).
 */
export type WaitlistTake = { ok: true; all: number | null } | { ok: false; cap: 'address' | 'all' };

/** The website's waitlist (ADR-0022): the listed numbers, sealed, and the day's request counts under keyed hashes. */
export interface WaitlistStore {
  /** Counts one join against the address and the day, both or neither. */
  take(day: string, addressKey: string, caps: { address: number; all: number }): Promise<WaitlistTake>;
  /** Counts one leave against the address's own share of leaves. */
  takeLeave(day: string, addressKey: string, cap: number): Promise<WaitlistTake>;
  /** Lists a number for a specialty. Joining again renews it: today's date, wording and seal; not yet sent. */
  join(entry: { phoneKey: string; phoneSealed: string; specialtyId: string; consentVersion: string }, now: Date): Promise<void>;
  /** Takes a number off every list; says how many rows went. */
  leave(phoneKey: string): Promise<number>;
  /** Deletes counts of days before `day`, rows listed before `listed`, and rows sent before `sent`. */
  purge(day: string, cutoffs: { listed: Date; sent: Date }): Promise<{ counts: number; rows: number }>;
}
export const WAITLIST_STORE = Symbol('WAITLIST_STORE');
