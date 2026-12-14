import type { NoteToastLine } from '../NoteToast';

/** What Save as card says (plan v2, section C, rule 7; board LinkStates "Card saved" and "Couldn't save the card"). */
export const CARD_COPY = {
  added: 'Card added. First review tomorrow.',
  /** Saved before (from this note or another): the card is hers already, now with this home. */
  already: 'Already in your cards.',
  saveFailed: 'Couldn’t save the card.',
  /** NOT_FOUND: the note that teaches it went out of the library while the peek was open. */
  noHome: 'This card can’t be made now: its note was taken down.',
  undoFailed: 'Couldn’t remove the card.',
  /** CONFLICT: she has rated, reported or checked it, or it is in a session: it stays, and can be set aside. */
  used: 'You’ve started on this card, so it stays.',
  aside: 'Card set aside.',
  asideFailed: 'Couldn’t set the card aside.',
} as const;

/** "Try again" only where a second try can work: never on a concept that has no home now. */
export function saveFault(code: string): { text: string; again: boolean } {
  return code === 'NOT_FOUND' ? { text: CARD_COPY.noHome, again: false } : { text: CARD_COPY.saveFailed, again: true };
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
