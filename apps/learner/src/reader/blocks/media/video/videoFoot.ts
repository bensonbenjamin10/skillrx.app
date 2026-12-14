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

/**
 * A tap or drag on the track at `share` (0 to 1) of its width: the second to go to, inside the clip. Null when the share
 * is not a number (a web click carries no `locationX`; review H1): the player then does not seek at all, never to 0:00.
 */
export const seekAt = (share: number, length: number): number | null => (Number.isFinite(share) ? clipAt(Math.max(0, Math.min(1, share)) * length, length) : null);

/** Where a pointer at `pageX` sits along a track whose left edge is at `left` and that is `wide` across, 0 to 1 (NaN when unknown). */
export const shareAt = (pageX: number, left: number, wide: number): number => (wide > 0 ? (pageX - left) / wide : Number.NaN);

/** The slider's step for a screen reader's swipe and the web's ← →: 5 s, inside the clip. */
export const SEEK_STEP = 5;
export const stepAt = (sec: number, length: number, dir: 1 | -1): number => clipAt(clipAt(sec, length) + dir * SEEK_STEP, length);

/** What the slider says its value is: "0:26 of 1:08". Its label names the control ("Seek"). */
export const seekValue = (sec: number, length: number): string => `${clock(clipAt(sec, length))} of ${clock(length)}`;

/** The player stands at its end (within half a second): Play then starts again from 0 (AVPlayer and ExoPlayer do not; review M2). */
export const atEnd = (sec: number, end: number): boolean => Number.isFinite(end) && end > 0 && sec >= end - 0.5;

/**
 * The doctor moved the player outside the range being played (a scrub, ← →): the range no longer stops it, and Rx's chip
 * and stretch go (review L1). A range with no end has no outside.
 */
export const leavesRange = (sec: number, range: { start: number; end: number | null }): boolean => range.end !== null && (sec < range.start - 0.5 || sec > range.end);

/** How long our foot stays over a playing picture with nothing touched before it hides (review L6). Never while paused. */
export const FOOT_HIDE_MS = 3000;

/** The key-hint row (board ClipWeb) is for a keyboard: the web at tablet and desktop widths, never a phone width or the apps (V4). */
export const showsKeys = (web: boolean, layoutClass: 'phone' | 'tablet' | 'desktop'): boolean => web && layoutClass !== 'phone';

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
