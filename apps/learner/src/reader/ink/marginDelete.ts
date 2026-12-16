import type { NoteToastLine } from '../NoteToast';
import type { InkLine } from './engine';
import { SETTLE_FAILED_LINE, type SettleResult } from './settle';

/**
 * Delete on a margin note's card (R1-177; Decision Log D-87, boards DeletePhone, DeletePhoneDone, DeleteCard): the
 * whole note goes at once, with no question first, and the reader's line says so with Undo for about 6 s, as Remove in
 * My marks. It is an erase of the note's strokes through the ink queue (`save/`), so it syncs, and Undo brings them back.
 */
export const MARGIN_DELETED = 'Margin note deleted';
/** Said on the reader's line when Undo did not bring the note back. */
export const MARGIN_NOT_RESTORED = 'Not undone.';

/** The strokes one Delete erases: every line of the note as the card shows it, each once. */
export const marginDeleteIds = (lines: readonly InkLine[]): string[] => [...new Set(lines.map((l) => l.id))];

/** The reader's line after a Delete: done with Undo, or the app's line for a change that was not saved. */
export function deletedLine(result: SettleResult, undo: () => void): NoteToastLine {
  if (result === 'failed') return { kind: 'amber', text: SETTLE_FAILED_LINE };
  return { kind: 'toast', text: MARGIN_DELETED, action: { label: 'Undo', onPress: undo } };
}

/** The reader's line after Undo: nothing (the note is back), or that it did not go through, which stays until she goes on. */
export const undoneLine = (result: SettleResult): NoteToastLine | null => (result === 'failed' ? { kind: 'amber', lead: MARGIN_NOT_RESTORED, text: SETTLE_FAILED_LINE, stays: true } : null);
