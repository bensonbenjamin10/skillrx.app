import { useCallback } from 'react';
import { newAttemptId } from '../model';
import type { InkLine } from './engine';
import { deletedLine, MARGIN_DELETED, marginDeleteIds, undoneLine } from './marginDelete';
import { eraseChange } from './pen/steps';
import type { NoteInkSource } from './useNoteInk';

/**
 * A margin note's Delete (R1-177, D-87): its strokes erased through the ink queue, and "Margin note deleted" with Undo
 * on the reader's line. With the pen (the apps) it is a change of the note's `PenStore`, as an eraser sweep is: saved
 * by the pen's saving, drawn gone at once with this session's strokes too, and its Undo is the store's while nothing
 * newer was done. Without it (the web, which never writes ink) it is one erase sent as a card's Delete is
 * (`NoteInkSource.erase`), and Undo sends that change again, undone. Null where neither can be made.
 */
export function useMarginDelete(source: NoteInkSource): ((lines: readonly InkLine[]) => void) | null {
  const { pen, erase, say } = source;
  const withPen = useCallback(
    (lines: readonly InkLine[]) => {
      const ids = marginDeleteIds(lines);
      if (!pen || !ids.length) return;
      const change = eraseChange(newAttemptId(), pen.topic, pen.version, ids);
      pen.store.make(change);
      pen.undoable(MARGIN_DELETED, change.id);
    },
    [pen],
  );
  const bySend = useCallback(
    (lines: readonly InkLine[]) => {
      const ids = marginDeleteIds(lines);
      if (!erase || !ids.length) return;
      const sent = erase(ids);
      const undo = () => {
        say?.(null);
        void sent.undo().then((r) => say?.(undoneLine(r)));
      };
      // Said at once, as the pen's Delete is; a Delete that was not saved replaces it with the line that says so.
      say?.(deletedLine('done', undo));
      void sent.done.then((r) => r === 'failed' && say?.(deletedLine(r, undo)));
    },
    [erase, say],
  );
  return pen ? withPen : erase ? bySend : null;
}
