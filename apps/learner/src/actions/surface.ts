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

export type PlaceKind = 'label' | 'video' | 'other';

/** A label Rx has lit on a labelled picture. */
export interface LitLabel {
  /** The event that lit it: undoing that event puts the label back as it was. */
  id: string;
  block: string;
  label: string;
}

/** A question of the note put in front of the doctor in Ask Rx's conversation. */
export interface OpenCheck {
  /** The event that opened it: undoing that event closes it, while it is unanswered. */
  id: string;
  questionId: string;
  /** The turn of Rx's whose answer offered it; null when the doctor asked for it themselves. */
  turn: string | null;
}

/** Where an opened check goes: Ask Rx's conversation, while it is open (`useRxChecks`). */
export interface CheckPort {
  open(check: OpenCheck): void;
  close(id: string): void;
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
  /** What a place is, for the actions that fit only one kind: a label of a labelled picture, a video (or a chapter of it), or anything else. */
  kind(place: ActionPlace): PlaceKind;
  /** Lights a label on the note's own picture (and shows it, if the doctor is testing themselves), until `hideLabel(id)`. */
  showLabel(lit: LitLabel): void;
  hideLabel(id: string): void;
  /** Plays seconds `from` to `to` of a video of this note in its own player, bringing it into view. */
  playRange(block: string, from: number, to: number): void;
  stopVideo(block: string): void;
  /** Whether the note, as this doctor is shown it, has this question. */
  hasQuestion(questionId: string): boolean;
  /** Puts the question in front of the doctor, to answer by their own tap; `closeCheck(id)` takes it away while it is unanswered. */
  openCheck(check: OpenCheck): void;
  closeCheck(id: string): void;
}
