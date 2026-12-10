import { ApiCallError } from '@skillrx/api-client';

/** What a doctor sees when a sign-in call fails. Branches on the typed code, never on the server's prose. */
export function signInError(e: unknown): string {
  if (!(e instanceof ApiCallError)) return 'Something went wrong. Try again.';
  switch (e.code) {
    case 'CODE_INVALID':
      return "That code didn't match. Check the message and try again.";
    case 'CODE_EXPIRED':
      return "That code has expired. We'll send a new one.";
    case 'RATE_LIMITED':
    case 'VALIDATION_FAILED':
      // The server's refusal names the limit or the problem with the number; it is written for doctors.
      return e.message;
    case 'NETWORK':
    case 'TIMEOUT':
      return "You're offline or the connection dropped. Check it and try again.";
    case 'DEPENDENCY_UNAVAILABLE':
      return "We couldn't reach WhatsApp or SMS just now. Try again in a minute.";
    default:
      return e.traceId ? `Something went wrong. Try again. (Ref ${e.traceId.slice(0, 8)})` : 'Something went wrong. Try again.';
  }
}

export const isCode = (e: unknown, code: ApiCallError['code']): boolean => e instanceof ApiCallError && e.code === code;
