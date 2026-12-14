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
