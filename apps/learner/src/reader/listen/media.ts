import type { ListenManifest, WatchLaterItem } from '@skillrx/contracts';

/**
 * Media while listening (R1-163; R1-25 P6, board ListenMedia, ADR-0028 as amended): a video or lesson the voice passes
 * is added to Watch later, with Rx's "Added to Watch later." and Undo in the player; the end of the note lists what
 * waits, each opening its place. Pure.
 *
 * Every media cue is added as it is passed, "a video whose sound stands alone" too: its "Play its sound | Skip" needs a
 * player for the video's own sound (Stream or Vimeo) that the app does not have yet, and its silence (ADR-0028: no
 * answer adds it) is what the doctor gets meanwhile.
 */

export interface MediaCue {
  block: string;
  media: 'video' | 'lesson';
  durationSec: number;
}

/**
 * The note's video and lesson cues, once each, in the manifest's order (any voice: the script is the same). `played`:
 * only the sections with these ids (the tracks recorded in the voice playing), so a cue in a section the voice skipped
 * is never "passed" (review L2).
 */
export function mediaCues(m: ListenManifest | null, played?: readonly string[]): MediaCue[] {
  if (!m) return [];
  const seen = new Set<string>();
  const out: MediaCue[] = [];
  for (const s of m.sections.filter((x) => !played || played.includes(x.id)))
    for (const c of s.cues)
      if (c.kind === 'media' && !seen.has(c.block)) {
        seen.add(c.block);
        out.push({ block: c.block, media: c.media, durationSec: c.durationSec });
      }
  return out;
}

/**
 * The cues the reading line has just gone past, forward: from the block it was on (`from`) to the one it is on now
 * (`to`; null at the note's end). A cue at `from` counts (the voice said its line and moved on); one at `to` waits until
 * the line leaves it. A move back, a first line (`from` null) and a cue already acted on (`done`) add nothing; a +15 s
 * skip over a video adds it (she let it pass).
 */
export function passedMedia(ids: readonly string[], cues: readonly MediaCue[], from: string | null, to: string | null, done: ReadonlySet<string>): MediaCue[] {
  if (from === null) return [];
  const a = ids.indexOf(from);
  const b = to === null ? ids.length : ids.indexOf(to);
  if (a < 0 || b <= a) return [];
  return cues.filter((c) => {
    const i = ids.indexOf(c.block);
    return i >= a && i < b && !done.has(c.block);
  });
}

/** "1:08" for a video, "6 min" for a lesson (board ListenStates2 "End of the note"). */
export function lengthLabel(kind: 'video' | 'lesson', sec: number): string {
  if (kind === 'lesson') return `${Math.max(1, Math.round(sec / 60))} min`;
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/**
 * What the end card lists: what still waits and is still in the note as loaded (one gone from it, or only in a newer
 * version, has no place here to open; review L3).
 */
export const endList = (items: readonly WatchLaterItem[], ids: readonly string[]): WatchLaterItem[] => items.filter((i) => i.state === 'waiting' && !i.gone && ids.includes(i.blockId));

/** Rx's line once the add is through; at the limit, why nothing was added. */
export const ADDED_LINE = 'Added to Watch later.';
export const FULL_LINE = 'Your Watch later is full. Watch or remove one to add more.';
