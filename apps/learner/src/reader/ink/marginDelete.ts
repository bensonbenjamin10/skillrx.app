import type { NoteToastLine } from '../NoteToast';
import type { InkLine } from './engine';
import { eraseChange } from './pen/steps';
import type { PenWiring } from './pen/wiring';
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

/**
 * The reader's line after a Delete: done with Undo, or the app's line for a change that was not saved. `keys`: the Delete
 * was pressed from the keyboard (the web), so the keyboard goes to the line's Undo (review L2).
 */
export function deletedLine(result: SettleResult, undo: () => void, keys = false): NoteToastLine {
  if (result === 'failed') return { kind: 'amber', text: SETTLE_FAILED_LINE };
  return { kind: 'toast', text: MARGIN_DELETED, action: { label: 'Undo', onPress: undo }, ...(keys ? { keys } : {}) };
}

/** How a Delete is made: with the pen where it writes (the apps), else as one sent erase (the web), else not at all. */
export const marginDeleteWay = (s: { pen?: unknown; erase?: unknown }): 'pen' | 'send' | null => (s.pen ? 'pen' : s.erase ? 'send' : null);

/**
 * A Delete with the pen: one erase in the note's store, then "Margin note deleted" with Undo, said after the change is
 * made so the line's own change does not take it away. Returns the change's id; null when the note had no strokes.
 */
export function deleteWithPen(pen: Pick<PenWiring, 'store' | 'undoable' | 'topic' | 'version'>, lines: readonly InkLine[], id: string): string | null {
  const ids = marginDeleteIds(lines);
  if (!ids.length) return null;
  pen.store.make(eraseChange(id, pen.topic, pen.version, ids));
  pen.undoable(MARGIN_DELETED, id);
  return id;
}

/** The reader's line after Undo: nothing (the note is back), or that it did not go through, which stays until she goes on. */
export const undoneLine = (result: SettleResult): NoteToastLine | null => (result === 'failed' ? { kind: 'amber', lead: MARGIN_NOT_RESTORED, text: SETTLE_FAILED_LINE, stays: true } : null);
