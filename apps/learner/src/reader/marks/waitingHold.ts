import type { WatchLaterItem } from '@skillrx/contracts';

/**
 * Taking an item off Watch later in My marks (R1-165; design pass W1 ruling, reusing My marks' Remove). Pure.
 *
 * A removal is held while its toast offers Undo (about 6 seconds): the item leaves the card at once, and the server is
 * told (`DELETE …/watch-later/:blockId`) only when the toast goes, My marks closes, another removal comes or the doctor
 * leaves the note, so Undo never needs the server. One removal is held at a time: a new one sends the last.
 */
export interface WaitingHold {
  /** Holds `block`'s removal, sending the one held before it. */
  hold: (block: string) => void;
  /** Undo: the held removal is dropped, and nothing is sent. Returns the block it was, or null. */
  undo: () => string | null;
  /** Sends the held removal, if there is one. */
  flush: () => void;
  /** The block whose removal is held, or null. */
  held: () => string | null;
}

export interface HoldEnds {
  /** The removal went through: the item is out of her list. */
  gone: (block: string) => void;
  /** It did not: the item is back, and the doctor is told. */
  back: (block: string) => void;
}

export function createWaitingHold(send: (block: string) => Promise<unknown>, ends: HoldEnds): WaitingHold {
  let held: string | null = null;
  const flush = () => {
    const b = held;
    held = null;
    if (b === null) return;
    send(b).then(
      () => ends.gone(b),
      () => ends.back(b),
    );
  };
  return {
    hold: (block) => {
      flush();
      held = block;
    },
    undo: () => {
      const b = held;
      held = null;
      return b;
    },
    flush,
    held: () => held,
  };
}

/** What the card lists: what waits, less the item whose removal is held (it left the card at once). */
export const shownWaiting = (items: readonly WatchLaterItem[], held: string | null): readonly WatchLaterItem[] => (held === null ? items : items.filter((i) => i.blockId !== held));

/** The item is out of her list (removed, or watched to its end). */
export const withoutItem = (items: readonly WatchLaterItem[], block: string): WatchLaterItem[] => items.filter((i) => i.blockId !== block);

/** The toast that answers a Remove on the card. */
export const REMOVED_WAITING = 'Removed from Watch later.';

/** The amber line when a removal did not get through: the item is back in the card. */
export const notRemovedLine = (online: boolean): { lead: string; text: string } => ({ lead: 'Not removed.', text: online ? 'It’s still in Watch later.' : 'You’re offline.' });
