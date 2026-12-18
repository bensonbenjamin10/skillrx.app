import type { Block } from '@skillrx/contracts';

/**
 * A video or active lesson of a note, as Watch later knows it (R1-25 P6): what it is, which library entry (a video's
 * media id; a lesson is its own block, so its block id), its title and its length in seconds (a video part's own length,
 * ADR-0027; a lesson's minutes). Pure. No note text beyond the title crosses.
 */
export interface WatchMedia {
  blockId: string;
  kind: 'video' | 'lesson';
  ref: string;
  title: string;
  durationSec: number;
}

/** The block as Watch later knows it, or null when it is neither a video nor an active lesson. */
export function watchMediaOf(b: Block): WatchMedia | null {
  if (b.type === 'video') return { blockId: b.id, kind: 'video', ref: b.video.id, title: b.title.trim(), durationSec: b.durationSec };
  if (b.type === 'active-lesson') return { blockId: b.id, kind: 'lesson', ref: b.id, title: b.title.trim(), durationSec: b.minutes * 60 };
  return null;
}

/** Every video and active lesson of a note, in reading order. */
export const watchMediaIn = (blocks: readonly Block[]): WatchMedia[] => blocks.flatMap((b) => watchMediaOf(b) ?? []);
