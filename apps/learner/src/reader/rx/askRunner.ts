import { ApiCallError } from '@skillrx/api-client';
import { RX_ANSWER_WAIT_MS, type RxAsk, type RxAskBody } from '@skillrx/contracts';
import type { Failure } from './conversation';

/** How often a reading ask is looked at again, and how long past the server's own wait before it is given up. */
export const POLL_MS = 1000;
export const GRACE_MS = 2500;
/** How long the last cancel is waited for before the doctor is told Rx is busy (its reply is still used if it brings an answer). */
export const CANCEL_WAIT_MS = 2500;

/** The three Ask Rx routes one ask uses. */
export interface AskApi {
  ask(body: RxAskBody): Promise<{ ask: RxAsk }>;
  get(id: string): Promise<{ ask: RxAsk }>;
  cancel(id: string): Promise<{ ask: RxAsk }>;
}

export interface AskClock {
  now(): number;
  /** Runs `fn` after `ms`; the returned function calls it off. */
  later(fn: () => void, ms: number): () => void;
}

/** What became of an ask: the server's word on it, or why the app has none. */
export interface Outcome {
  ask?: RxAsk;
  /** Null takes back a failure shown too early (the answer landed after all). */
  failure?: Failure | null;
}

const failureOf = (e: unknown): Failure => (e instanceof ApiCallError && e.code === 'RX_DAILY_LIMIT' ? 'limit' : e instanceof ApiCallError && e.code === 'NOT_FOUND' ? 'gone' : 'busy');
/** No word from the server (no network, no reply in time, a broken reply, a 5xx): it may have taken the ask all the same. */
const maybeTaken = (e: unknown): boolean => !(e instanceof ApiCallError) || e.status === 0 || e.status >= 500 || e.code === 'BAD_RESPONSE';
const answeredState = (a: RxAsk | null): a is RxAsk => a?.state === 'answer' || a?.state === 'notInNote';

/**
 * One ask at a time, from sending to its end (routes in docs/domains/learning.md). It is looked at again about every
 * second while Rx reads and given up a little after the server's own wait. **An ask the doctor no longer waits for is
 * always stopped on the server, so it is not counted**: on Stop or close; when the server's reply to the ask arrives
 * after Stop or close (the cancel sent before the server had the ask found nothing to stop); and when that reply never
 * arrives (that cancel is sent once: if it is lost as well, the server may still answer and count the ask). An answer
 * that lands just as the app gives up was counted, so it is shown; one that lands as the doctor presses Stop is not
 * (they asked to stop).
 */
export function createAskRunner(api: AskApi, clock: AskClock, onChange: (askId: string, o: Outcome) => void) {
  let live: { askId: string; taken: boolean; off: (() => void) | null } | null = null;
  const cancel = (askId: string): Promise<RxAsk | null> => api.cancel(askId).then((r) => r.ask, () => null);

  const settle = (askId: string, o: Outcome): boolean => {
    if (live?.askId !== askId) return false;
    if (o.failure || o.ask?.state !== 'reading') live = null;
    onChange(askId, o);
    return true;
  };

  /** The wait is over: the ask is stopped; busy is said when the cancel replies or after a short wait, whichever is first. */
  const giveUp = (askId: string) => {
    if (live?.askId !== askId) return;
    const late = cancel(askId);
    const off = clock.later(() => settle(askId, { failure: 'busy' }), CANCEL_WAIT_MS);
    live.off = off;
    void late.then((a) => {
      off();
      // An answer was counted, so it is shown, also over a "busy" said a moment ago (unless Try again has replaced the turn).
      if (answeredState(a)) return void (settle(askId, { ask: a }) || onChange(askId, { ask: a, failure: null }));
      settle(askId, { failure: 'busy' });
    });
  };

  const watch = (askId: string, until: number) => {
    if (live?.askId !== askId) return;
    live.off = clock.later(() => {
      void api.get(askId).then((r) => r.ask, () => null).then((ask) => {
        if (live?.askId !== askId) return;
        if (ask && ask.state !== 'reading') return void settle(askId, { ask });
        if (clock.now() >= until) return giveUp(askId);
        if (ask) settle(askId, { ask });
        watch(askId, until);
      });
    }, POLL_MS);
  };

  return {
    /** True while an ask is on its way or being read. */
    busy: (): boolean => live !== null,
    /** Sends an ask. False (and nothing sent) while another is still going. */
    start(body: RxAskBody): boolean {
      if (live) return false;
      const askId = body.askId;
      live = { askId, taken: false, off: null };
      api.ask(body).then(
        (r) => {
          if (live?.askId !== askId) return void cancel(askId);
          live.taken = true;
          if (settle(askId, { ask: r.ask }) && r.ask.state === 'reading') watch(askId, clock.now() + RX_ANSWER_WAIT_MS + GRACE_MS);
        },
        (e: unknown) => {
          if (maybeTaken(e)) void cancel(askId);
          settle(askId, { failure: failureOf(e) });
        },
      );
      return true;
    },
    /** Stops the ask on its way, if any, and says which it was. Nothing more is heard of it. */
    stop(): string | null {
      if (!live) return null;
      const { askId, taken, off } = live;
      live = null;
      off?.();
      if (taken) void cancel(askId);
      return askId;
    },
  };
}

export type AskRunner = ReturnType<typeof createAskRunner>;
