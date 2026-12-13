/**
 * Port: how the waitlist keeps a phone number at rest (ADR-0022). `find` is a keyed hash, the same for the same number
 * every time, so a number can be found to be taken off; `seal` encrypts the number itself, so the one message can be
 * sent, bound to its own hash, so a sealed value read under another row's hash reads nothing; `open` reads a sealed
 * number back given that hash, or null when it cannot (a different key, a damaged or moved value). The secret lives
 * only in the adapter (`adapters/crypto`). Bound to null when WAITLIST_KEY is not set: the list then takes nothing.
 */
export interface PhoneSealer {
  find(phone: string): string;
  seal(phone: string): string;
  open(sealed: string, phoneKey: string): string | null;
}
export const PHONE_SEALER = Symbol('PHONE_SEALER');
