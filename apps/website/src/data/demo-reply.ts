import type { RxAnswer, RxNotInNote } from '@skillrx/contracts';

/**
 * What the site's /ask-demo route tells the browser (ADR-0021): the server's answer and count, which limit ran out, or
 * that Rx cannot answer now. Types only, so the page's script carries no contracts code.
 *
 * - `answer`, `notInNote`: Rx was asked; `left` is the server's count.
 * - `limit`: `visitor` when this visitor's own 3 are used, `shared` for the network's or the day's cap (or no address).
 * - `unavailable`: switched off, busy, a burst from one address, or no answer in time: nothing was charged.
 */
export type DemoReply =
  | { kind: 'answer'; answer: RxAnswer; left: number }
  | { kind: 'notInNote'; notInNote: RxNotInNote; left: number }
  | { kind: 'limit'; cap: 'visitor' | 'shared'; left: number }
  | { kind: 'unavailable' };

/** The visitor's cookie: a random id, made by the site at the first question, kept 2 days at most (ADR-0021). */
export const DEMO_COOKIE = 'skillrx_demo';
export const DEMO_COOKIE_MAX_AGE_S = 2 * 24 * 60 * 60;
/** The site waits this long for Rx, then says it can't answer right now (board DemoWeb, state 1). */
export const DEMO_TIMEOUT_MS = 15_000;
