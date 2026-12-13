/** A request counted against the day, or refused: whose share was used up (the address's first, then the day's). */
export type WaitlistTake = { ok: true } | { ok: false; cap: 'address' | 'all' };

/** The website's waitlist (ADR-0022): the listed numbers, sealed, and the day's request counts under keyed hashes. */
export interface WaitlistStore {
  /** Counts one request against the address and the day, both or neither. */
  take(day: string, addressKey: string, caps: { address: number; all: number }): Promise<WaitlistTake>;
  /** Lists a number for a specialty. A number already listed for it is left as it is (its first date stands). */
  join(entry: { phoneKey: string; phoneSealed: string; specialtyId: string }): Promise<void>;
  /** Takes a number off every list; says how many rows went. */
  leave(phoneKey: string): Promise<number>;
  /** Deletes counts of days before `day`, rows listed before `listed`, and rows sent before `sent`. */
  purge(day: string, cutoffs: { listed: Date; sent: Date }): Promise<{ counts: number; rows: number }>;
}
export const WAITLIST_STORE = Symbol('WAITLIST_STORE');
