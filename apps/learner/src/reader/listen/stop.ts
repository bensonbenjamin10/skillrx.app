import type { TopicMeter } from '@skillrx/contracts';
import type { Track } from './plan';

/**
 * Where listening stops at today's limit (R1-25 P4, server plan v2 M4; R1-162): the server's `listenStop` rule, applied
 * to the last block the reader may show (`readable`, the later of the stop block and the furthest reached). `block`: the
 * voice stops when it would start a block past it (the end of that block, as reading). `section`: it plays on to the end
 * of the section (the recorded track) holding that block. The index is in the note's block order; null: no stop. Pure.
 */
export function listenStopIndex(ids: readonly string[], readable: number | null, meter: Pick<TopicMeter, 'listenStop'> | null, tracks: readonly Track[]): number | null {
  if (readable === null) return null;
  if (meter?.listenStop !== 'section' || readable < 0) return readable;
  const id = ids[readable];
  const t = tracks.find((x) => x.sentences.some((s) => s.block === id));
  if (!t) return readable;
  return Math.max(readable, ...t.sentences.map((s) => ids.indexOf(s.block)));
}

/** Whether the voice, about to say a sentence in `block`, has passed the stop. */
export const pastStop = (ids: readonly string[], block: string, stop: number | null): boolean => stop !== null && ids.indexOf(block) > stop;

/** The spoken warning is due: the last minutes have started (`warnInSeconds` 0) and it was not said this reading day. */
export const warningDue = (m: Pick<TopicMeter, 'warnInSeconds' | 'state'> | null, saidFor: string | null, day: string | null): boolean =>
  !!m && m.state !== 'limit' && m.warnInSeconds === 0 && day !== null && saidFor !== day;
