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

/**
 * Where listening stops at the limit (R1-25 P4, server plan v2 M4). `block`: the end of the block playing, the same rule
 * as reading (R1-08). `section`: the end of its section (the approved design E8). **The one-line switch**: a question
 * to Benson is open (server plan v2.10, 1); block is the default because a section end can give several free minutes.
 * The stop kept in `meter_stops` is always the block rule's ({@link stopIndex}); the section rule is applied only when that
 * stop is read for listening ({@link mayRecordAtListen}, and the app playing to `stopBlockId`'s section end), so reading
 * never inherits it (review L1).
 */
export type ListenStop = 'block' | 'section';
export const LISTEN_STOP: ListenStop = 'block';

/**
 * For each block of a note (by index), the index of the last block of its section. Sections start at each id in
 * `sectionIds` (the note's level-1 headings); blocks before the first heading are a section of their own.
 */
export function sectionEnds(blockIds: readonly string[], sectionIds: readonly string[]): number[] {
  const starts = new Set(sectionIds);
  const ends = new Array<number>(blockIds.length);
  let end = blockIds.length - 1;
  for (let i = blockIds.length - 1; i >= 0; i--) {
    ends[i] = end;
    if (starts.has(blockIds[i]!)) end = i - 1;
  }
  return ends;
}

/**
 * Where listening may play to in a topic under `rule` (`ends` from {@link sectionEnds}): the stored block stop as a
 * listener reads it. The block rule is {@link stopIndex}; the section rule takes the end of the section of that capped
 * block, so reach still bounds which section, and the stop never passes the end of the section the doctor reached.
 */
export function stopIndexListen(rule: ListenStop, at: number, furthest: number, ends: readonly number[]): number {
  const s = stopIndex(at, furthest);
  return rule === 'section' ? Math.max(s, ends[s] ?? s) : s;
}

/**
 * {@link mayRecordAt} for a listen-place save under `rule`: with the section rule a stop recorded by reading (a block)
 * still lets the listener finish that block's section. Reading saves keep {@link mayRecordAt}.
 */
export function mayRecordAtListen(rule: ListenStop, at: number, stop: number | null, furthest: number | null, ends: readonly number[]): boolean {
  if (rule === 'block' || stop === null) return mayRecordAt(at, stop, furthest);
  return mayRecordAt(at, Math.max(stop, ends[stop] ?? stop), furthest);
}

/** Seconds of counted time before the last minutes start (0 once they have): when the app says its warning (P4). */
export const warnIn = (u: Usage, lastMinutes: number): number => Math.max(0, remaining(u) - lastMinutes * 60);
