import type { NoteToastLine } from '../NoteToast';

/** What Save as card says (plan v2, section C, rule 7; board LinkStates "Card saved" and "Couldn't save the card"). */
export const CARD_COPY = {
  added: 'Card added. First review tomorrow.',
  /** Saved before (from this note or another): the card is hers already, now with this home. */
  already: 'Already in your cards.',
  saveFailed: 'Couldn’t save the card.',
  /** NOT_FOUND: the note that teaches it went out of the library while the peek was open (design pass on PR 165, F2). */
  noHome: 'The note that teaches this isn’t in your book now, so it can’t be saved as a card.',
  undoFailed: 'Couldn’t remove the card.',
  /** CONFLICT: she has rated, reported or checked it, or it is in a session: it stays, and can be set aside. */
  used: 'You’ve started on this card, so it stays.',
  aside: 'Card set aside.',
  asideFailed: 'Couldn’t set the card aside.',
} as const;

/**
 * A save that failed: Try again where a second try can work. A concept with no home now (NOT_FOUND) is no fault to try
 * again: null, and the peek's buttons give way to `CARD_COPY.noHome`.
 */
export function saveFault(code: string): { text: string } | null {
  return code === 'NOT_FOUND' ? null : { text: CARD_COPY.saveFailed };
}

/**
 * An Undo that did not go through: a used card is offered "Set aside"; anything else may be tried again. NOT_FOUND is
 * no fault: her card is gone already (null), which is what Undo asked for.
 */
export function undoFault(code: string): { text: string; next: 'aside' | 'again' } | null {
  if (code === 'NOT_FOUND') return null;
  return code === 'CONFLICT' ? { text: CARD_COPY.used, next: 'aside' } : { text: CARD_COPY.undoFailed, next: 'again' };
}

/** The line after a save: a new card can be undone; one she had already cannot (it may have a history). `keys`: the keyboard goes to its Undo. */
export function savedLine(created: boolean, undo: (byKeys: boolean) => void, keys = false): NoteToastLine {
  return created ? { kind: 'toast', text: CARD_COPY.added, action: { label: 'Undo', onPress: undo }, keys } : { kind: 'toast', text: CARD_COPY.already };
}
