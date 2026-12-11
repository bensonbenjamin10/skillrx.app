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
}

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
 * stops the line until the next `pump`.
 */
export function ratingQueue(deps: QueueDeps, initial: readonly KeptRating[] = []) {
  let items: KeptRating[] = [...initial];
  let running: Promise<void> | null = null;

  const put = (next: KeptRating[]) => {
    items = next;
    deps.save(items);
    deps.changed?.(items.length);
  };

  async function run(): Promise<void> {
    while (items.length) {
      const k = items[0]!;
      try {
        const r = await deps.post(k);
        put(withoutKept(items, k.answerId));
        deps.settled(k, { kind: 'done', r });
      } catch (e: unknown) {
        if (!isFinal(e)) {
          deps.settled(k, { kind: 'waiting' });
          return;
        }
        put(withoutKept(items, k.answerId));
        deps.settled(k, { kind: 'gone' });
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
    put(withKept(items, k));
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

  return { add, pump, merge, waiting: () => items.length, items: () => [...items] };
}
export type RatingQueue = ReturnType<typeof ratingQueue>;
