import { useCallback } from 'react';
import { newAttemptId } from '../model';
import type { InkLine } from './engine';
import { deletedLine, deleteWithPen, marginDeleteIds, marginDeleteWay, undoneLine } from './marginDelete';
import type { NoteInkSource } from './useNoteInk';

/**
 * A margin note's Delete (R1-177, D-87): its strokes erased through the ink queue, and "Margin note deleted" with Undo
 * on the reader's line. With the pen (the apps) it is a change of the note's `PenStore`, as an eraser sweep is: saved
 * by the pen's saving, drawn gone at once with this session's strokes too, and its Undo is the store's while nothing
 * newer was done. Without it (the web, which never writes ink) it is one erase sent as a card's Delete is
 * (`NoteInkSource.erase`), and Undo sends that change again, undone. Null where neither can be made. `byKeys`: pressed
 * from the keyboard (the web): the line's Undo takes the keyboard (review L2).
 */
export function useMarginDelete(source: NoteInkSource): ((lines: readonly InkLine[], byKeys: boolean) => void) | null {
  const { pen, erase, say } = source;
  const withPen = useCallback(
    (lines: readonly InkLine[]) => void (pen && deleteWithPen(pen, lines, newAttemptId())),
    [pen],
  );
  const bySend = useCallback(
    (lines: readonly InkLine[], byKeys: boolean) => {
      const ids = marginDeleteIds(lines);
      if (!erase || !ids.length) return;
      const sent = erase(ids);
      const undo = () => {
        say?.(null);
        void sent.undo().then((r) => say?.(undoneLine(r)));
      };
      // Said at once, as the pen's Delete is; a Delete that was not saved replaces it with the line that says so.
      say?.(deletedLine('done', undo, byKeys));
      void sent.done.then((r) => r === 'failed' && say?.(deletedLine(r, undo, byKeys)));
    },
    [erase, say],
  );
  const way = marginDeleteWay(source);
  return way === 'pen' ? withPen : way === 'send' ? bySend : null;
}
