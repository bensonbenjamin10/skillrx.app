import { ApiCallError } from '@skillrx/api-client';

/** Why something did not load: no network, not there (a withdrawn topic), or anything else, with a ref to quote. */
export type LoadFailure = { kind: 'offline' } | { kind: 'notFound' } | { kind: 'other'; ref: string | null };

/** The call never got an answer: no network or a timeout. */
export const isNetworkError = (e: unknown): boolean => e instanceof ApiCallError && (e.code === 'NETWORK' || e.code === 'TIMEOUT');

/**
 * Classifies a failed load (board "States"). A call that got no answer is "offline" only when the device says it has no
 * network; with a network it is SkillRx that could not be reached, which is an error with Try again, not the doctor's
 * connection. Branches on the typed code, never on prose.
 */
export function loadFailureOf(e: unknown, online: boolean): LoadFailure {
  if (isNetworkError(e)) return online ? { kind: 'other', ref: null } : { kind: 'offline' };
  if (e instanceof ApiCallError) {
    if (e.code === 'NOT_FOUND') return { kind: 'notFound' };
    return { kind: 'other', ref: e.traceId?.slice(0, 8) ?? null };
  }
  return { kind: 'other', ref: null };
}

/** The line under an error's title: the server's ref when it answered, else that it could not be reached. */
export function errorBody(f: { ref: string | null }): string {
  return f.ref ? `Something went wrong on our side. Try again. (Ref ${f.ref})` : "We couldn't reach SkillRx just now. Try again.";
}
