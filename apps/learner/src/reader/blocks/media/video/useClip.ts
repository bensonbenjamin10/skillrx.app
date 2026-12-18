import type { VideoPart } from '@skillrx/contracts';
import { useCallback, useEffect, useMemo, useReducer } from 'react';
import { activeLink, clipStep, resumeOf, showsEnd, showsOutside, startFlow, type ClipConfig, type ClipEvent, type ClipFlow, type Playing } from './clipFlow';
import type { PlayLink, PlayRange } from './videoTime';

/**
 * Where she was in each part this session, in its own time, for "Resume 1:20" (kept while the app runs). Keyed by the
 * note and the block (review L5): block ids like `v1` repeat across notes.
 */
const positions = new Map<string, number>();

export interface Clip {
  playing: Playing | null;
  /** The end card takes the player's place. */
  ended: boolean;
  /** "Outside the checked part." shows under the player. */
  outside: boolean;
  /** Where to offer to resume, in the part's own time, or null. */
  resume: number | null;
  /** The play link that plays its range now (its chip reads "Playing …"). */
  active: Playing | null;
  /** Where a part's player is now, in its own seconds (its chapter lights), or null when nothing plays yet. */
  at: number | null;
  granted: (range: PlayRange, link: PlayLink | null) => void;
  stopped: () => void;
  onTime: (playerSec: number) => void;
  onEnd: () => void;
  onPlaying: (on: boolean) => void;
}

/**
 * A video block's play state (R1-159): the rules live in `clipFlow.ts`, pure and tested as a story; this only feeds
 * them and keeps the resume point. A whole video (`part` null) only plays and stops, so it keeps its behaviour.
 */
export function useClip(topic: string, blockId: string, part: VideoPart | null | undefined, durationSec: number, youtube: boolean): Clip {
  const key = `${topic}:${blockId}`;
  const config = useMemo<ClipConfig>(() => ({ part: part ?? null, durationSec, youtube }), [part, durationSec, youtube]);
  const reducer = useCallback((s: ClipFlow, e: ClipEvent) => clipStep(config, s, e), [config]);
  const [s, dispatch] = useReducer(reducer, null, () => startFlow(part ? (positions.get(key) ?? null) : null));
  useEffect(() => {
    if (!part) return;
    if (s.position === null) positions.delete(key);
    else positions.set(key, s.position);
  }, [part, key, s.position]);
  const granted = useCallback((range: PlayRange, link: PlayLink | null) => dispatch({ type: 'granted', range, link }), []);
  const stopped = useCallback(() => dispatch({ type: 'stopped' }), []);
  const onTime = useCallback((sec: number) => dispatch({ type: 'time', sec }), []);
  const onEnd = useCallback(() => dispatch({ type: 'ended' }), []);
  const onPlaying = useCallback((on: boolean) => (on ? undefined : dispatch({ type: 'paused' })), []);
  return { playing: s.playing, ended: showsEnd(config, s), outside: showsOutside(config, s), resume: resumeOf(config, s), active: activeLink(s), at: s.playing ? s.last : null, granted, stopped, onTime, onEnd, onPlaying };
}
