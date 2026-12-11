import { ApiCallError } from '@skillrx/api-client';

/** The one offline line (fit-and-finish review, round 1); StateView shows it as the shared offline state. */
export const OFFLINE = "You're offline. Check your connection. Nothing you've done is lost.";

/** What a doctor sees when loading or saving an answer fails (board "States"). Branches on the typed code. */
export function onboardingError(e: unknown): string {
  if (!(e instanceof ApiCallError)) return "Couldn't save that. Try again.";
  switch (e.code) {
    case 'NETWORK':
    case 'TIMEOUT':
      return OFFLINE;
    case 'VALIDATION_FAILED':
      // The server's refusal is written for doctors ("NEET PG is not an exam for Resident.").
      return e.message;
    default:
      return e.traceId ? `Something went wrong. Try again. (Ref ${e.traceId.slice(0, 8)})` : 'Something went wrong. Try again.';
  }
}
