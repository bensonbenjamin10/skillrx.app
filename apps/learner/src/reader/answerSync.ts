import { ApiCallError } from '@skillrx/api-client';
import type { AttemptResponse, PostAttemptBody } from '@skillrx/contracts';
import { isMeterLimit } from '../meter/model';
import type { Waiting } from './waiting';

/**
 * What became of one send: recorded; refused at today's limit (the pick is dropped, the limit shown); its topic or
 * question is gone (404: kept failed in the reader, never sent again by itself); or no answer (kept, waits to sync).
 */
export type Outcome = 'done' | 'limit' | 'gone' | 'failed';

export interface SyncDeps {
  post: (slug: string, body: PostAttemptBody) => Promise<AttemptResponse>;
  /** The server's verdict for a pick (or nothing more to show, `null`, at the limit). */
  settled: (w: Waiting, outcome: Outcome, r?: AttemptResponse) => void;
  /** About to send: the reader shows it sending. */
  sending: (w: Waiting) => void;
  /** Keep on the device (no answer) or let go of it (recorded, refused, gone). */
  keep: (w: Waiting) => void;
  release: (w: Waiting) => void;
  /** Today's free time is used up. Called once per batch, however many picks the server refuses. */
  limit: () => void;
}

const keyOf = (w: Waiting) => `${w.slug}:${w.phase}:${w.questionId}`;

function outcomeOf(e: unknown): Exclude<Outcome, 'done'> {
  if (isMeterLimit(e)) return 'limit';
  if (e instanceof ApiCallError && e.code === 'NOT_FOUND') return 'gone';
  return 'failed';
}

/**
 * Sends answers and resends the ones waiting on the device (the reader's `useAnswers`, kept free of React so it can be
 * tested with a fake client). Each send keeps its attempt id, so the server records it once; a pick already on its way
 * is not sent twice; a pick whose topic is gone is never resent by itself; a resend stops at the first limit refusal.
 */
export function answerSync(deps: SyncDeps) {
  const inFlight = new Set<string>();
  const gone = new Set<string>();

  async function send(w: Waiting): Promise<Outcome | 'busy'> {
    const k = keyOf(w);
    if (inFlight.has(k)) return 'busy';
    inFlight.add(k);
    deps.sending(w);
    try {
      const { slug, ...body } = w;
      const r = await deps.post(slug, body);
      gone.delete(w.attemptId);
      deps.release(w);
      deps.settled(w, 'done', r);
      return 'done';
    } catch (e: unknown) {
      const o = outcomeOf(e);
      if (o === 'failed') deps.keep(w);
      else deps.release(w);
      if (o === 'gone') gone.add(w.attemptId);
      deps.settled(w, o);
      return o;
    } finally {
      inFlight.delete(k);
    }
  }

  /** A pick sent by the doctor (an answer, or Try again): a limit refusal shows the limit. */
  async function sendOne(w: Waiting): Promise<Outcome | 'busy'> {
    const o = await send(w);
    if (o === 'limit') deps.limit();
    return o;
  }

  /** Every waiting pick, one after another: once each, original ids; stops at the first limit refusal. */
  async function resendAll(ws: readonly Waiting[]): Promise<void> {
    const seen = new Set<string>();
    for (const w of ws) {
      if (gone.has(w.attemptId) || seen.has(w.attemptId)) continue;
      seen.add(w.attemptId);
      if ((await send(w)) === 'limit') {
        deps.limit();
        return;
      }
    }
  }

  return { sendOne, resendAll };
}
