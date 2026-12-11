import { ApiCallError } from '@skillrx/api-client';
import { OFFLINE_COPY, UNREACHABLE_COPY } from './copy';

/**
 * Why something did not load: no network, not there (a withdrawn topic), or anything else: SkillRx could not be reached
 * (`unreachable`), it answered with an error (`server`, with a ref to quote when it sent one), or the app itself failed
 * (`app`).
 */
export type LoadCause = 'unreachable' | 'server' | 'app';
export type LoadFailure = { kind: 'offline' } | { kind: 'notFound' } | { kind: 'other'; cause: LoadCause; ref: string | null };

/** The call never got an answer: no network or a timeout. */
export const isNetworkError = (e: unknown): boolean => e instanceof ApiCallError && (e.code === 'NETWORK' || e.code === 'TIMEOUT');

/**
 * Classifies a failed load (board "States"). A call that got no answer is "offline" only when the device says it has no
 * network; with a network it is SkillRx that could not be reached, which is an error with Try again, not the doctor's
 * connection. Branches on the typed code, never on prose.
 */
export function loadFailureOf(e: unknown, online: boolean): LoadFailure {
  if (isNetworkError(e)) return online ? { kind: 'other', cause: 'unreachable', ref: null } : { kind: 'offline' };
  if (e instanceof ApiCallError) {
    if (e.code === 'NOT_FOUND') return { kind: 'notFound' };
    return { kind: 'other', cause: 'server', ref: e.traceId?.slice(0, 8) ?? null };
  }
  return { kind: 'other', cause: 'app', ref: null };
}

/**
 * The words for a load that got no answer: offline when the device says so ({@link OFFLINE_COPY}), otherwise "Can't
 * reach SkillRx" ({@link UNREACHABLE_COPY}), never blaming the doctor's network as fact. Null when SkillRx answered.
 */
export function noAnswerCopy(f: LoadFailure): { title: string; body: string; action: string } | null {
  if (f.kind === 'offline') return OFFLINE_COPY;
  if (f.kind === 'other' && f.cause === 'unreachable') return UNREACHABLE_COPY;
  return null;
}

/** The line under an error's title: SkillRx answered with an error (its ref when sent), could not be reached, or the app failed. */
export function errorBody(f: { cause: LoadCause; ref: string | null }): string {
  if (f.cause === 'unreachable') return UNREACHABLE_COPY.body;
  if (f.cause === 'server') return `Something went wrong on our side. Try again.${f.ref ? ` (Ref ${f.ref})` : ''}`;
  return 'Something went wrong. Try again.';
}
