import type { RxAnswer, RxNotInNote } from '@skillrx/contracts';
import { type KeptAnswer, type PlaceOf, type ReadPassage, toAnswer, toNotInNote, withheld } from './rx-ask';

/**
 * The website's Ask Rx demo (ADR-0021). Pure: the shares of a day, when the day ends, and Rx's reply as the site
 * shows it. A visitor asks about one line of one note; the answer is shaped as a doctor's is, without marks.
 */

/** Model calls a network address (an IPv4 address or an IPv6 /48) gets in an India day, across its visitors. */
export const DEMO_PER_ADDRESS = 30;
/** Demo calls in flight in one process at most, so the demo cannot use the model quota doctors' own questions need. */
export const DEMO_IN_FLIGHT = 3;
/** Questions from one address in a minute before the database is asked at all. */
export const DEMO_BURST_PER_MINUTE = 6;
/**
 * The room a demo reply has, thinking included (a doctor's ask has 4,096). With the note's own length it bounds what
 * one call can cost: the day's ceiling was priced at about 1.5 US cents a call (ADR-0021, Consequences). A reply cut
 * short by it is a failed call: the site shows its stored example.
 */
export const DEMO_MAX_OUTPUT_TOKENS = 1024;
/** The fixed note is read at most this often per process. */
export const DEMO_NOTE_HOLD_MS = 60_000;

const DAY_MS = 86_400_000;
const IST_OFFSET_MS = 330 * 60_000;

/** Seconds until the India day turns (the counts are per India day): what a refused visitor is told to wait. */
export const secondsToNextIndiaDay = (now: Date): number => Math.max(1, Math.ceil((DAY_MS - ((now.getTime() + IST_OFFSET_MS) % DAY_MS)) / 1000));

/** The share of the day at which the log first says the demo is running out. */
export const nearlyFull = (perDay: number): number => Math.ceil(perDay * 0.8);

/** Rx's reply could not be kept as resting on the note: it says so and guesses nothing. */
export const DEMO_UNGROUNDED: RxNotInNote = { missing: "I can't answer that from this note without guessing.", says: null, sources: [] };

export type DemoKept = ({ kind: 'answer' } & KeptAnswer) | { kind: 'notInNote'; missing: string; says: string | null; key: string | null } | { kind: 'ungrounded' };

/**
 * What the site is sent for a reply Rx kept. No marks: the site shows one paragraph of the note, not the note, so
 * nothing can point into it (a label becomes its text, a clip is dropped, as when a note changed under an answer).
 */
export function demoReply(kept: DemoKept, passages: readonly ReadPassage[], place: PlaceOf): { state: 'answer'; answer: RxAnswer; notInNote: null } | { state: 'notInNote'; answer: null; notInNote: RxNotInNote } {
  if (kept.kind === 'answer') return { state: 'answer', answer: withheld(toAnswer(kept, passages, place)), notInNote: null };
  return { state: 'notInNote', answer: null, notInNote: kept.kind === 'ungrounded' ? DEMO_UNGROUNDED : toNotInNote(kept, passages) };
}
