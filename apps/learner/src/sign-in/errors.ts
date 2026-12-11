import { ApiCallError } from '@skillrx/api-client';
import { noAnswerLine } from '../onboarding/errors';

const tries = (n: number) => `${n} ${n === 1 ? 'try' : 'tries'} left`;

/** What a doctor sees when a sign-in call fails. Branches on the typed code, never on the server's prose. */
export function signInError(e: unknown): string {
  if (!(e instanceof ApiCallError)) return 'Something went wrong. Try again.';
  switch (e.code) {
    case 'CODE_INVALID':
      // The board's wording ("States", Error · code): "That code didn't match. 2 tries left."
      return e.triesLeft ? `That code didn’t match. ${tries(e.triesLeft)}.` : "That code didn’t match. Check the message and try again.";
    case 'CODE_EXPIRED':
      return 'That code has expired.';
    case 'RATE_LIMITED':
    case 'VALIDATION_FAILED':
      // The server's refusal names the limit or the problem with the number; it is written for doctors.
      return e.message;
    case 'NETWORK':
    case 'TIMEOUT':
      // The same words as every other screen (round 2, A53): offline only when the device says so.
      return noAnswerLine();
    case 'DEPENDENCY_UNAVAILABLE':
      return "We couldn’t reach WhatsApp or SMS just now. Try again in a minute.";
    default:
      return e.traceId ? `Something went wrong. Try again. (Ref ${e.traceId.slice(0, 8)})` : 'Something went wrong. Try again.';
  }
}

/**
 * Seconds until this device may check a code again, when the failure was a lockout: the last wrong try
 * (CODE_INVALID with no tries left), or a check refused while locked (RATE_LIMITED with when to retry). Else null.
 */
export function lockoutSeconds(e: unknown): number | null {
  if (!(e instanceof ApiCallError) || !e.retryAfterSeconds) return null;
  if (e.code === 'RATE_LIMITED' || (e.code === 'CODE_INVALID' && e.triesLeft === 0)) return e.retryAfterSeconds;
  return null;
}

/** The lockout, counting down: "Too many wrong codes. Try again in 7:59." */
export function lockoutMessage(secondsLeft: number): string {
  if (secondsLeft <= 0) return 'You can try a code again now.';
  const m = Math.floor(secondsLeft / 60);
  const s = String(secondsLeft % 60).padStart(2, '0');
  return `Too many wrong codes. Try again in ${m}:${s}.`;
}

export const isCode = (e: unknown, code: ApiCallError['code']): boolean => e instanceof ApiCallError && e.code === code;

/**
 * What a code problem offers besides its message (board "States", Error · code): a wrong code offers "Send a new
 * code" once the resend wait is over; an expired code offers a new one at once (the server has
 * no live code to protect). A send the limits refused adds one line on why, under the server's own words; nothing
 * is said about limits otherwise. Locked, terms and other problems offer neither.
 */
export function codeProblemHelp(kind: string, resendWaitSeconds: number): { note: string | null; sendNew: boolean } {
  if (kind === 'expired') return { note: null, sendNew: true };
  if (kind === 'invalid') return { note: null, sendNew: resendWaitSeconds <= 0 };
  if (kind === 'sendRefused') return { note: 'New codes are limited for each number, to keep your account safe.', sendNew: false };
  return { note: null, sendNew: false };
}
