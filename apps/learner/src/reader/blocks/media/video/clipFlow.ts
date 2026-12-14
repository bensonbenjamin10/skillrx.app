import type { VideoPart } from '@skillrx/contracts';
import { atPartEnd, outsidePart, ownTime, resumeAt } from './videoPart';
import type { PlayLink, PlayRange } from './videoTime';

/**
 * What a video block shows, step by step (R1-159, ADR-0027; boards ClipPhone, ClipEndPhone, ClipPlayingPhone,
 * ClipStates): the poster, the player, our end card, the "Outside the checked part" row and a play link's "Playing"
 * chip. Pure, so the whole flow is tested as a story (clipFlow.test.ts); `useClip` only feeds it.
 *
 * The rules, as decided on review (L4, U2): the end card shows only at the PART's end (near `part.to` on YouTube, the
 * clip's end on Stream). A play link's or Rx's range ending just pauses, on both hosts, and keeps the resume point.
 * A new play changes nothing on screen until its grant arrives (M1): Replay keeps the end card till then.
 */

export interface ClipConfig {
  /** The part a block is; null for a whole video, which only plays and stops, as it always has. */
  part: VideoPart | null;
  durationSec: number;
  youtube: boolean;
}

/** A play the player was given: its range in the part's own time, `n` to restart it, the link that asked for it. */
export interface Playing {
  range: PlayRange;
  n: number;
  link: PlayLink | null;
}

export interface ClipFlow {
  playing: Playing | null;
  /** The part has played to its end: the end card takes the player's place. */
  ended: boolean;
  /** A YouTube part's player is outside the part (she scrubbed away). */
  outside: boolean;
  /** The link that asked for this play still plays its range: its chip reads "Playing 0:12–0:40". */
  linkOn: boolean;
  /** Where she is in the part, in its own seconds, kept for "Resume 1:20"; null once the part has ended. */
  position: number | null;
  /** The last time reported inside the part during this play (null before the first). */
  last: number | null;
}

export type ClipEvent =
  /** The grant for a new play arrived: the player (re)starts at `range`. */
  | { type: 'granted'; range: PlayRange; link: PlayLink | null }
  /** Nothing plays any more: no grant, another video started, an error, or Keep reading. */
  | { type: 'stopped' }
  /** The player says where it is (a YouTube part's player in the lecture's seconds). */
  | { type: 'time'; sec: number }
  /** The player says it reached its end (YouTube's state 0, a stream's `ended`). */
  | { type: 'ended' }
  /** The player paused (a stream says so; YouTube's embed is stopped by us at a range's end). */
  | { type: 'paused' };

export const startFlow = (position: number | null = null): ClipFlow => ({ playing: null, ended: false, outside: false, linkOn: false, position, last: null });

/** YouTube's embed ends at `part.to`: a state 0 more than this far before it is not the part's end (a range's stop). */
const END_SLACK = 1.5;

export function clipStep(c: ClipConfig, s: ClipFlow, e: ClipEvent): ClipFlow {
  switch (e.type) {
    case 'granted':
      return { ...s, playing: { range: e.range, n: (s.playing?.n ?? 0) + 1, link: e.link }, ended: false, outside: false, linkOn: !!c.part && !!e.link, last: null };
    case 'stopped':
      return { ...s, playing: null, ended: false, outside: false, linkOn: false };
    case 'paused':
      return s.linkOn ? { ...s, linkOn: false } : s;
    case 'time':
      return onTime(c, s, e.sec);
    case 'ended':
      return onEnded(c, s);
  }
}

function onTime(c: ClipConfig, s: ClipFlow, sec: number): ClipFlow {
  const { part, youtube, durationSec } = c;
  if (!part || !s.playing || s.ended) return s;
  // A YouTube embed's first word can be 0:00, before it has moved to the part: that is not her scrubbing away.
  if (youtube && sec < 0.5 && part.from > 1 && s.last === null) return s;
  if (youtube && outsidePart(part, sec)) return s.outside ? s : { ...s, outside: true };
  const own = Math.min(durationSec, Math.max(0, ownTime(part, youtube, sec)));
  if (atPartEnd(durationSec, own)) return partEnded(s);
  const end = s.playing.range.end;
  const linkOn = s.linkOn && !(end !== null && own >= end - 0.25);
  return { ...s, outside: false, position: own, last: own, linkOn };
}

function onEnded(c: ClipConfig, s: ClipFlow): ClipFlow {
  if (!c.part || !s.playing || s.ended) return s;
  // Only the part's own end shows the card; a state 0 well inside the part (a range's end) just stops there.
  const early = c.youtube && !s.outside && s.last !== null && s.last < c.durationSec - END_SLACK;
  return early ? { ...s, linkOn: false } : partEnded(s);
}

const partEnded = (s: ClipFlow): ClipFlow => ({ ...s, ended: true, outside: false, linkOn: false, position: null });

/** "Resume 1:20" on the poster: a part of 2 minutes or more she left part-way, when nothing plays. */
export const resumeOf = (c: ClipConfig, s: ClipFlow): number | null => (c.part && !s.playing ? resumeAt(c.durationSec, s.position) : null);

/** The end card shows in the player's place. */
export const showsEnd = (c: ClipConfig, s: ClipFlow): boolean => !!c.part && !!s.playing && s.ended;

/** The "Outside the checked part." row shows under the player. */
export const showsOutside = (c: ClipConfig, s: ClipFlow): boolean => !!c.part && c.youtube && !!s.playing && !s.ended && s.outside;

/** The play link whose chip reads "Playing …" now, or null. */
export const activeLink = (s: ClipFlow): Playing | null => (s.linkOn && s.playing?.link ? s.playing : null);
