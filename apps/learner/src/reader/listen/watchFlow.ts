import type { AddWatchLaterResponse } from '@skillrx/contracts';
import { ApiCallError } from '@skillrx/api-client';
import type { MediaCue } from './media';
import type { Track } from './plan';

/**
 * Watch later's rules while listening (R1-163 review H1, M1, M3, M4; UX U2, U3), apart from the hook that sends: what
 * an add's answer and failure mean, what is sent again, when Rx may say the phrase, and what is due when she stops. Pure.
 */

/** The answer to an add: the caption and Undo only when this add put the item in her list (H1). */
export const addShown = (r: AddWatchLaterResponse): boolean => r.added && r.item.state === 'waiting';

/**
 * A failed add: `full` at the limit (Rx says why); `again` when it may go through later (no connection, a time-out, the
 * server's own fault), sent again with the same id (M1); `drop` for a refusal that will not change.
 */
export function addFailure(e: unknown): 'full' | 'again' | 'drop' {
  if (!(e instanceof ApiCallError)) return 'again';
  if (e.code === 'WATCH_LATER_LIMIT') return 'full';
  return e.code === 'NETWORK' || e.code === 'TIMEOUT' || e.status >= 500 ? 'again' : 'drop';
}

/** An add kept to be sent again: the same id, so the server counts it once. */
export interface OwedAdd {
  cue: MediaCue;
  id: string;
}

/** What to send again now: the kept adds not already on their way. */
export const sendAgain = (owed: ReadonlyMap<string, OwedAdd>, flying: ReadonlySet<string>): OwedAdd[] => [...owed.values()].filter((o) => !flying.has(o.cue.block));

/** Rx's phrase waits for a sentence's start (M3, U3) and is dropped when the voice is not playing there or holds. */
export const phraseNow = (s: { phase: string; held: unknown }, speaking: boolean): boolean => s.phase === 'playing' && !s.held && !speaking;

/** How far the voice is into the sentence it has just begun (ms): it goes back there after the phrase, so no word is cut. */
export const into = (sentence: { start: number }, ms: number): number => Math.max(0, ms - sentence.start);

/** A sentence counts as said this close to its end (the player reports time about every 250 ms). */
const SAID_SLACK_MS = 300;

/**
 * Due when she stops (U2): the video or lesson the line is on, once its line has been said to the end (its block's last
 * sentence in the section, played through), and not acted on already this visit. Null otherwise.
 */
export function dueAtStop(cues: readonly MediaCue[], tracks: readonly Track[], at: { track: number; ms: number }, block: string | null, done: ReadonlySet<string>): MediaCue | null {
  const cue = cues.find((c) => c.block === block);
  if (!cue || done.has(cue.block)) return null;
  const last = (tracks[at.track]?.sentences ?? []).filter((s) => s.block === cue.block).pop();
  return last && at.ms >= last.end - SAID_SLACK_MS ? cue : null;
}

/** Rx's lines in the player (the add's caption is the ADR-0028 wording; board ListenMedia). */
export const UNDO_FAILED_LINE = 'Couldn’t undo. Try again.';
