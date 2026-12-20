import { timingSafeEqual } from 'node:crypto';
import type { CodeChannel } from '@skillrx/contracts';
import type { CheckOutcome, StartOutcome, VerificationPort } from '../../modules/identity';
import { log } from '../../platform/log';

/**
 * The store reviewers' way in (App Review, Google Play review): they cannot receive a WhatsApp code, so ONE number,
 * set only by the server's env (REVIEW_SIGN_IN_PHONE + REVIEW_SIGN_IN_CODE), signs in with ONE fixed code. Every other
 * number goes to the real sender untouched; the code never works for any other number. Nothing is sent to the reviewer
 * number (no vendor call), and every send and check for it is logged under REVIEW_SIGN_IN_* (never the code). The sign-in
 * service's own limits still apply in front of this: a code must have been asked for in the window, and wrong tries
 * lock the number exactly as for a doctor. Unset: this adapter is not built at all (verification.provider.ts).
 */
export class ReviewVerificationAdapter implements VerificationPort {
  private readonly code: Buffer;
  constructor(
    private readonly inner: VerificationPort,
    private readonly phone: string,
    code: string,
  ) {
    this.code = Buffer.from(code);
  }

  async start(phone: string, channel: CodeChannel): Promise<StartOutcome> {
    if (phone !== this.phone) return this.inner.start(phone, channel);
    log.warn('REVIEW_SIGN_IN_START', `reviewer number asked for a ${channel} code; none sent, the fixed review code applies`);
    return { ok: true };
  }

  async check(phone: string, code: string): Promise<CheckOutcome> {
    if (phone !== this.phone) return this.inner.check(phone, code);
    const typed = Buffer.from(code);
    const right = typed.length === this.code.length && timingSafeEqual(typed, this.code);
    if (right) log.warn('REVIEW_SIGN_IN_APPROVED', 'reviewer number signed in with the fixed review code');
    else log.error('REVIEW_SIGN_IN_WRONG', 'reviewer number typed a wrong code: a run of these is someone guessing');
    return right ? 'approved' : 'wrong';
  }
}
