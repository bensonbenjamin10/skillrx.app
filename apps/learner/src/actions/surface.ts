import type { ActionPlace, RxAnchor } from '@skillrx/contracts';

/** Whether a place is in the note as this doctor is shown it: there, past what they may read now, or not in it. */
export type Found = 'here' | 'pastLimit' | 'absent';

/** One of Rx's marks on the overlay: the words (the anchor's range; without one the whole part or block), numbered and named. */
export interface OverlayMark {
  /** The event that drew it: undoing that event takes this mark off. */
  id: string;
  anchor: RxAnchor;
  n: number | null;
  label: string | null;
}

/**
 * What an action may do to the reader (ADR-0009 §2): the handlers know only this, the reading view implements it, and
 * tests drive the dispatcher with a fake. It grows with the actions (a panel, the stage, a check); nothing is here
 * before an action needs it.
 */
export interface ReaderSurface {
  /** The note on screen. */
  topic(): string;
  find(place: ActionPlace): Found;
  /** Where the doctor is now (the block on the reading line): where "back" returns to. Null before the note is laid out. */
  place(): ActionPlace | null;
  /** Brings a place of this note to the reading line. */
  scrollTo(anchor: RxAnchor): void;
  /** Opens another note at a block, over this one. Returns how to come back. */
  openNote(topic: string, block: string): () => void;
  drawMark(mark: OverlayMark): void;
  clearMark(id: string): void;
}
