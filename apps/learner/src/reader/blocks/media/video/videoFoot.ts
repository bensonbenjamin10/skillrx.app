import type { VideoPart } from '@skillrx/contracts';
import { clock } from './videoTime';

/**
 * Our own player's foot and what it says (design pass V1–V3; boards ClipStates "Paused", "Chapters inside the clip",
 * "Rx plays a range inside it"): the clip's time and length, the track, Rx's stretch on it, the chip over the picture
 * and the chapter that plays now. Pure, so they are tested. Every time here is the CLIP's own, never the file's.
 */

/**
 * A block's length as the doctor is told it, everywhere (meta line, poster badge, end card, the foot): a part's own
 * length (`to − from`, which sign-off holds to `durationSec` within a second or two), or the video's.
 */
export const clipLength = (part: VideoPart | null | undefined, durationSec: number): number =>
  part && part.to > part.from ? Math.round(part.to - part.from) : durationSec;

/** Where the player is, held inside the clip (a file can run past the cut, or report a hair before 0). */
export const clipAt = (sec: number, length: number): number => Math.min(Math.max(0, length), Math.max(0, Number.isFinite(sec) ? sec : 0));

/** "0:26 / 1:08": the foot's time, in the clip's own clock. */
export const footTime = (sec: number, length: number): string => `${clock(clipAt(sec, length))} / ${clock(length)}`;

/** How far along the track is played, 0 to 1. */
export const footShare = (sec: number, length: number): number => (length > 0 ? clipAt(sec, length) / length : 0);

/** A tap on the track at `share` (0 to 1) of its width: the second to go to, inside the clip. */
export const seekAt = (share: number, length: number): number => clipAt(Math.max(0, Math.min(1, share)) * length, length);

/** Rx's stretch of the clip as a band on the track, in percent of its width; null when there is none to draw. */
export function stretchBand(range: { from: number; to: number } | null | undefined, length: number): { left: number; width: number } | null {
  if (!range || length <= 0 || range.to <= range.from) return null;
  const from = clipAt(range.from, length);
  const to = clipAt(range.to, length);
  if (to <= from) return null;
  return { left: (from / length) * 100, width: Math.max(2, ((to - from) / length) * 100) };
}

/** The chip over the picture: "Plays 0:12 to 0:40" while Rx offers the part, "Rx · 0:12 to 0:40" while it plays it. */
export const cueChipWords = (part: string, playing: boolean): string => (playing ? `Rx · ${part}` : `Plays ${part}`);

/** The chapter that plays now (its row lights in the list), or null before the first report or outside them all. */
export function currentChapter(chapters: ReadonlyArray<{ id: string; from: number; to: number }>, sec: number | null): string | null {
  if (sec === null) return null;
  let hit: string | null = null;
  for (const c of chapters) if (sec >= c.from - 0.25 && sec < c.to) hit = c.id;
  return hit;
}

/** What the foot's play button says to a screen reader. */
export const playLabel = (paused: boolean): string => (paused ? 'Play' : 'Pause');
