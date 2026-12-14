import type { TopicMeter } from '@skillrx/contracts';
import type { Track } from './plan';

/**
 * Where listening stops at today's limit (R1-25 P4, server plan v2 M4; R1-162), the server's own rule
 * (`mayRecordAtListen`, review M4): `block`: the later of the stop block and the furthest block reached, as reading;
 * `section`: the later of the end of the stop block's section (the recorded track holding it) and the furthest block
 * reached. Never the section end of the furthest block. The voice stops when it would start a block past it. The index
 * is in the note's block order; -1: nothing here is open; null: no stop. Pure.
 */
export function listenStopIndex(ids: readonly string[], meter: Pick<TopicMeter, 'state' | 'stopBlockId' | 'listenStop'> | null, furthest: string | null, tracks: readonly Track[]): number | null {
  if (meter?.state !== 'limit') return null;
  const stop = meter.stopBlockId ? ids.indexOf(meter.stopBlockId) : -1;
  const far = furthest ? ids.indexOf(furthest) : -1;
  if (meter.listenStop !== 'section' || stop < 0) return Math.max(-1, stop, far);
  const id = ids[stop];
  const t = tracks.find((x) => x.sentences.some((s) => s.block === id));
  const end = t ? Math.max(stop, ...t.sentences.map((s) => ids.indexOf(s.block))) : stop;
  return Math.max(end, far);
}

/** Whether the voice, about to say a sentence in `block`, has passed the stop. */
export const pastStop = (ids: readonly string[], block: string, stop: number | null): boolean => stop !== null && ids.indexOf(block) > stop;

/** The spoken warning is due: the last minutes have started (`warnInSeconds` 0) and it was not said this reading day. */
export const warningDue = (m: Pick<TopicMeter, 'warnInSeconds' | 'state'> | null, saidFor: string | null, day: string | null): boolean =>
  !!m && m.state !== 'limit' && m.warnInSeconds === 0 && day !== null && saidFor !== day;
