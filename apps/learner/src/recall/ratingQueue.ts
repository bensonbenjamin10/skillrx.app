import { ApiCallError } from '@skillrx/api-client';
import type { RecallAnswerResponse } from '@skillrx/contracts';
import { withKept, withoutKept, type KeptRating } from './ratings';

/**
 * What became of one rating: recorded (`done`, with the server's answer); refused for good (`gone`: the card left the
 * session, was set aside or its topic withdrawn, or the session is not this doctor's: sending it again cannot help);
 * or no answer (`waiting`: offline, SkillRx unreachable or failing; kept on the device and sent again).
 */
export type RatingOutcome = { kind: 'done'; r: RecallAnswerResponse } | { kind: 'gone' } | { kind: 'waiting' };

export interface QueueDeps {
  post: (k: KeptRating) => Promise<RecallAnswerResponse>;
  /** Keeps the list on the device (every change; an empty list deletes it). */
  save: (items: KeptRating[]) => void;
  settled: (k: KeptRating, o: RatingOutcome) => void;
  /** The number waiting changed. */
  changed?: (waiting: number) => void;
  /** A rating let go without the server recording it, with a typed code (default: a console warning). */
  dropped?: (k: KeptRating, code: DropCode) => void;
}

/**
 * Why a rating was let go unrecorded: `RECALL_RATING_GAVE_UP` it failed {@link MAX_TRIES} times with an answer that
 * may be about the rating itself (a 500, a bad response; never a 502/503/504, a timeout or no connection); `RECALL_RATING_UNSENDABLE` sending it threw something that is not a
 * call failure (a bug: sending it again would throw again); `RECALL_RATING_OVER_CAP` more ratings were waiting than the
 * device keeps, and this was the oldest.
 */
export type DropCode = 'RECALL_RATING_GAVE_UP' | 'RECALL_RATING_UNSENDABLE' | 'RECALL_RATING_OVER_CAP';

/**
 * Tries of one rating that fail with an answer that may be about the rating itself (a 500, a response that does not
 * match its contract) before it is let go, so it cannot block the line. "No answer" ({@link isNoAnswer}) never counts.
 */
export const MAX_TRIES = 5;

/**
 * No answer at all, or one that sending later fixes by itself: offline, timed out, the sign-in to renew, SkillRx
 * unreachable or overloaded (502, 503, 504), or asked to slow down (408, 429). Never counted: such a rating is kept
 * until it is sent, however long the outage (bounded only by the device's cap, `KEPT_CAP`).
 */
const NO_ANSWER_STATUS = new Set([401, 408, 429, 502, 503, 504]);
export const isNoAnswer = (e: ApiCallError): boolean => e.code === 'NETWORK' || e.code === 'TIMEOUT' || NO_ANSWER_STATUS.has(e.status);

/** A refusal that sending again cannot fix: a 4xx other than auth, timing out or being rate limited. */
export function isFinal(e: unknown): boolean {
  if (!(e instanceof ApiCallError)) return false;
  return e.status >= 400 && e.status < 500 && e.status !== 401 && e.status !== 408 && e.status !== 429;
}

/**
 * The doctor's recall ratings, sent one after another in the order they were given (a card forgotten and then got
 * right on its second ask must reach the server in that order). Each is kept on the device before it is sent and let
 * go once the server has answered, so a rating made offline, or in a tab that is closed, is sent the next time recall
 * opens or the device is back online, with its own answer id (the server records it once). A rating with no answer
 * stops the line until the next `pump`; one the server keeps failing ({@link MAX_TRIES}), or that cannot be sent, is
 * let go with a typed code, so one bad rating never holds the rest back. `dispose` (sign-out) stops the line for good:
 * nothing more is sent or kept on the device.
 */
export function ratingQueue(deps: QueueDeps, initial: readonly KeptRating[] = []) {
  let items: KeptRating[] = [...initial];
  let running: Promise<void> | null = null;
  let disposed = false;
  const tries = new Map<string, number>();
  const dropped = deps.dropped ?? ((_k: KeptRating, code: DropCode) => console.warn(`${code}: a recall rating was let go unrecorded`));

  const put = (next: KeptRating[]) => {
    if (disposed) return;
    items = next;
    deps.save(items);
    deps.changed?.(items.length);
  };

  /** Lets a rating go: it leaves the device and the line, and the screen hears it is gone. */
  const letGo = (k: KeptRating, code: DropCode | null) => {
    tries.delete(k.answerId);
    put(withoutKept(items, k.answerId));
    if (code) dropped(k, code);
    deps.settled(k, { kind: 'gone' });
  };

  async function run(): Promise<void> {
    while (items.length && !disposed) {
      const k = items[0]!;
      try {
        const r = await deps.post(k);
        if (disposed) return;
        tries.delete(k.answerId);
        put(withoutKept(items, k.answerId));
        deps.settled(k, { kind: 'done', r });
      } catch (e: unknown) {
        if (disposed) return;
        if (!(e instanceof ApiCallError)) letGo(k, 'RECALL_RATING_UNSENDABLE');
        else if (isFinal(e)) letGo(k, null);
        else if (!isNoAnswer(e) && (tries.get(k.answerId) ?? 0) + 1 >= MAX_TRIES) letGo(k, 'RECALL_RATING_GAVE_UP');
        else {
          if (!isNoAnswer(e)) tries.set(k.answerId, (tries.get(k.answerId) ?? 0) + 1);
          deps.settled(k, { kind: 'waiting' });
          return;
        }
      }
    }
  }

  /** Sends what is waiting; one run at a time (a second call joins the run in progress). */
  function pump(): Promise<void> {
    running ??= run().finally(() => {
      running = null;
    });
    return running;
  }

  /** A new rating: kept, then sent after every rating before it. */
  function add(k: KeptRating): Promise<void> {
    if (disposed) return Promise.resolve();
    const next = withKept(items, k);
    // Past the device's cap the oldest waiting ratings go first: never silently.
    for (const x of items) if (x.answerId !== k.answerId && !next.some((y) => y.answerId === x.answerId)) dropped(x, 'RECALL_RATING_OVER_CAP');
    put(next);
    // A run in progress picks it up; otherwise start one. If the run in progress stopped at a rating with no answer,
    // this one waits behind it until the next pump.
    return running ? running.then(() => pump()) : pump();
  }

  /** Ratings found on the device later (another screen kept them): added behind the ones already here, once each. */
  function merge(found: readonly KeptRating[]): void {
    let next = items;
    for (const k of found) if (!next.some((x) => x.answerId === k.answerId)) next = withKept(next, k);
    if (next !== items) put(next);
  }

  /** Signed out: stop for good; nothing more is sent or written to the device. */
  function dispose(): void {
    disposed = true;
  }

  return { add, pump, merge, dispose, waiting: () => items.length, items: () => [...items] };
}
export type RatingQueue = ReturnType<typeof ratingQueue>;
