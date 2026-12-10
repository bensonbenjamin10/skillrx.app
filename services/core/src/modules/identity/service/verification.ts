import type { CodeChannel } from '@skillrx/contracts';

/**
 * Port: send a sign-in code and check it. Twilio Verify implements it in production (adapters/twilio); the dev
 * sender implements it locally and in tests (adapters/dev). The vendor owns the code: we never see or store it.
 */
export interface VerificationPort {
  start(phone: string, channel: CodeChannel): Promise<StartOutcome>;
  check(phone: string, code: string): Promise<CheckOutcome>;
}

export type StartOutcome =
  | { ok: true }
  /** This channel cannot reach the number (no WhatsApp, channel not set up). The service tries SMS. */
  | { ok: false; reason: 'channel_unavailable' }
  | { ok: false; reason: 'invalid_phone' }
  /** The vendor's own limit for this number. */
  | { ok: false; reason: 'rate_limited' }
  | { ok: false; reason: 'unavailable' }
  /** Timed out: the code may still arrive. The send stays counted. */
  | { ok: false; reason: 'unknown' };

export type CheckOutcome = 'approved' | 'wrong' | 'expired' | 'unavailable';

export const VERIFICATION = Symbol('VERIFICATION');
