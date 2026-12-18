import type { TopicMeter } from '@skillrx/contracts';

/** Reading counts only while the doctor moved the note this recently (a phone left open on a page counts nothing). */
export const IDLE_MS = 2 * 60_000;

/**
 * Which beat a second of the reader's clock belongs to (spine step 12; R1-25 P4, R1-162): while Listen plays, a
 * `listen` beat, counted by the clock with no "moved lately" rule (the doctor may be looking away); otherwise a `read`
 * beat, only in front of the doctor and recently moved. Nothing for the taster, with a plan, or at the limit. Pure.
 */
export function beatMode(state: TopicMeter['state'] | null, listening: boolean, inFront: boolean, idleMs: number): 'read' | 'listen' | null {
  if (state === 'exempt' || state === 'unlimited' || state === 'limit') return null;
  if (listening) return 'listen';
  return inFront && idleMs <= IDLE_MS ? 'read' : null;
}

/** A beat goes after this much active reading or listening. */
export const BEAT_SECONDS = 30;

/** The meter's clock between beats: the kind of the seconds counted, how many, and whether a beat waits to be sent. */
export interface TickClock {
  kind: 'read' | 'listen';
  seconds: number;
  pending: boolean;
}

/**
 * One tick of the reader's meter clock (review H1, M1). `mode` is this second's kind ({@link beatMode}); `add` the
 * seconds it counts (1 for reading; for listening the wall-clock time since the last tick, so a hidden tab whose timers
 * are throttled still counts what played, capped at the server's `maxSeconds` per beat). A change of kind first sends
 * what was counted of the old kind, and a beat that failed is always sent again, so one lost beat never stops the
 * rest. Returns the clock after the tick and whether to send now. Pure.
 */
export function meterTick(c: TickClock, mode: 'read' | 'listen' | null, add: number, maxSeconds: number): TickClock & { send: boolean } {
  if (!mode) return { ...c, send: c.pending };
  if (mode !== c.kind) {
    if (c.pending || c.seconds >= 1) return { ...c, send: true };
    c = { ...c, kind: mode };
  }
  const seconds = Math.min(maxSeconds, c.seconds + Math.max(0, add));
  return { ...c, seconds, send: seconds >= BEAT_SECONDS || c.pending };
}
