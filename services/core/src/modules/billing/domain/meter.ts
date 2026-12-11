import { MAX_BEAT_SECONDS, type MeterState } from '@skillrx/contracts';

/**
 * The meter's rules (spine step 12), pure. The server counts reading time from beats; nothing here reads a clock.
 */

/**
 * How much of a beat counts. A beat counts at most {@link MAX_BEAT_SECONDS} and never more than the real time since
 * the doctor's counting cursor (the end of what was last counted, or a minute ago when that is older). The cursor
 * moves by exactly what was counted, so fractions carry over: a reader beating every 30 s counts 30 s a beat over time,
 * while two devices, or a client beating fast, cannot count faster than the wall clock.
 */
export function clampBeat(claimedSeconds: number, cursor: Date | null, now: Date): { counted: number; cursor: Date } {
  const floor = now.getTime() - MAX_BEAT_SECONDS * 1000;
  const from = Math.min(now.getTime(), Math.max(cursor?.getTime() ?? floor, floor));
  const counted = Math.max(0, Math.min(claimedSeconds, MAX_BEAT_SECONDS, Math.floor((now.getTime() - from) / 1000)));
  return { counted, cursor: new Date(from + counted * 1000) };
}

/**
 * Where free time ends in a topic when it runs out at block `at`: that block, but never more than one block past the
 * furthest block the server holds as reached (`furthest`, -1 for none). A beat or a save claiming a far block cannot
 * open the note beyond what the doctor actually reached.
 */
export const stopIndex = (at: number, furthest: number): number => Math.max(0, Math.min(at, furthest + 1));

export interface Usage {
  allowanceSeconds: number;
  usedSeconds: number;
}

/** free → lastFive (at `lastMinutes` or fewer left) → limit (nothing left). */
export function stateOf(u: Usage, lastMinutes: number): Extract<MeterState, 'free' | 'lastFive' | 'limit'> {
  const left = remaining(u);
  if (left === 0) return 'limit';
  return left <= lastMinutes * 60 ? 'lastFive' : 'free';
}

export const remaining = (u: Usage): number => Math.max(0, u.allowanceSeconds - u.usedSeconds);

/** True when this beat used up the day's allowance: before it something was left, after it nothing. */
export const crossedLimit = (before: Usage, after: Usage): boolean => remaining(before) > 0 && remaining(after) === 0;

/**
 * At the limit, may the doctor record a reading position or an answer at block `at` (its index in the live note)?
 * Only up to the later of the block they were in when free time ran out in this topic (`stop`) and the place they had
 * already reached (`furthest`, which never moves back when they scroll up). Reading already open is never taken away; nothing further is opened.
 */
export function mayRecordAt(at: number, stop: number | null, furthest: number | null): boolean {
  return at <= Math.max(stop ?? -1, furthest ?? -1);
}
