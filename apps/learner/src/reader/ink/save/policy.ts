import { ApiCallError } from '@skillrx/api-client';
import type { InkChangeBody, InkChangeResponse, InkDrop } from '@skillrx/contracts';

/**
 * How the saver treats a failed send (contract `inkRoutes`, M7): no network, a timeout, 408, 429 and 5xx are sent
 * again with the same id and step, after a wait; any other 4xx the core answered (its error envelope) is final for that
 * send (400 an app bug, 404 the note was never published, 409 the id was used for another body). 413 is final too, but
 * for a sync it only means "smaller" (`tooBig`). An answer that is not the core's (`BAD_RESPONSE`: a proxy page, a
 * route an older core does not have) is never a reason to let go of ink: it is sent again. 401 waits too: the session
 * renews itself. Only a send's own refusal lets go of it; a whole sync that fails falls back to one PUT at a time
 * (`saver.ts`).
 */
export type Failure = 'again' | 'final';

/** The body was too big for the server or a proxy (413), whoever answered. */
export const tooBig = (e: unknown): boolean => e instanceof ApiCallError && e.status === 413;

export function failureOf(e: unknown): Failure {
  if (!(e instanceof ApiCallError)) return 'again';
  if (tooBig(e)) return 'final';
  if (e.code === 'NETWORK' || e.code === 'TIMEOUT' || e.code === 'BAD_RESPONSE') return 'again';
  return e.status >= 400 && e.status < 500 && e.status !== 401 && e.status !== 408 && e.status !== 429 ? 'final' : 'again';
}

/** The code a failure is logged with (`ApiCallError.code`, `TOO_LARGE` for a 413, or `UNKNOWN` for something that is not a call failure). */
export const codeOf = (e: unknown): string => (tooBig(e) ? 'TOO_LARGE' : e instanceof ApiCallError ? e.code : 'UNKNOWN');

/**
 * Tries in a row that get no answer while the device is online: for a sync, before it falls back to one PUT at a time;
 * for one PUT, before its note stops (parked) and says "Couldn't save your last strokes." with Try again, while the
 * other notes go on. Offline tries are not counted: the queue waits for the network.
 */
export const MAX_TRIES = 5;
const FIRST_WAIT_MS = 1000;
const LONGEST_WAIT_MS = 30_000;

/** The wait before try `n + 1` (n ≥ 1): 1, 2, 4, 8 s… at most 30 s, and never less than the server's `retryAfterSeconds`. */
export function waitMs(n: number, e?: unknown): number {
  const after = e instanceof ApiCallError && e.retryAfterSeconds ? e.retryAfterSeconds * 1000 : 0;
  return Math.max(after, Math.min(LONGEST_WAIT_MS, FIRST_WAIT_MS * 2 ** Math.max(0, n - 1)));
}

/** Drops that mean a stroke does not show: an added stroke the server did not keep, or one an Undo or Redo could not bring back. */
const NOT_KEPT: ReadonlySet<InkDrop> = new Set(['invalid', 'space', 'place', 'noteChanged', 'limit']);

export interface Judged {
  /** Strokes that will not show (the app stops drawing them). */
  refused: string[];
  /** The note is full of ink: "This note is full of ink. Erase some to write more." */
  full: boolean;
  /** Everything named was taken (`already` is never a failure: the stroke is there). */
  taken: boolean;
  /** The drops by reason, for the log (counts only). */
  why: Partial<Record<InkDrop, number>>;
}

/**
 * The server's answer to one send, per id (`dropped`), read for the app. An added stroke dropped for a reason in
 * `NOT_KEPT` is not drawn any more; `gone` (an Undo of an erase, or a Redo, that cannot bring a stroke back) hides that
 * stroke. A dropped erase or keep (`notFound`: a stroke she does not have, or one on another note) changes nothing on
 * screen and is only logged: an erase of a stroke that is not there has nothing to take away, and a keep that did not
 * hold leaves the stroke dimmed where it was.
 */
export function judgeAnswer(body: InkChangeBody | null, r: Pick<InkChangeResponse, 'dropped'>): Judged {
  const added = new Set((body?.add ?? []).map((s) => s.id));
  const why: Partial<Record<InkDrop, number>> = {};
  const refused: string[] = [];
  for (const d of r.dropped) {
    why[d.why] = (why[d.why] ?? 0) + 1;
    if (d.why === 'gone' || (NOT_KEPT.has(d.why) && added.has(d.id))) refused.push(d.id);
  }
  return { refused, full: r.dropped.some((d) => d.why === 'limit'), taken: r.dropped.every((d) => d.why === 'already'), why };
}

/**
 * A change with margin notes refused as a bad body (R1-174): what a core from before R1-183 answers to a stroke's `side`
 * (its strict body has no such field). Like any refusal it is final, so the queue never blocks on it (`failureOf`); this
 * says why, for the log (`READER_PEN_MARGIN_REFUSED`). Deploy the core with R1-183 before an app that sends `side`.
 */
export const marginRefused = (code: string, body: InkChangeBody | undefined): boolean => code === 'VALIDATION_FAILED' && !!body?.add?.some((a) => a.side);
