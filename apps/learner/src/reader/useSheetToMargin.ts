import type { Block } from '@skillrx/contracts';
import { useEffect, useRef } from 'react';
import { focusNoteIfLost } from './rx/domSelection';

/** The sheet has faded by then. */
const FOCUS_AFTER_MS = 400;

/**
 * Closes the explanation's sheet when the window makes room for a margin while it is open: the same words stand there
 * now, and the link they were opened from is gone, so the note takes the keyboard. Only as the margin arrives: a
 * question in a case has no margin, so its link opens the sheet at every width. `inked`: her pen has these blocks' margin.
 */
export function useSheetToMargin(explaining: string | null, room: boolean, blocks: readonly Block[], inked: ReadonlySet<string>, close: (none: null) => void): void {
  const inPlace = !!explaining && blocks.some((b) => b.type === 'question' && b.questionId === explaining && !inked.has(b.id));
  const had = useRef(room);
  useEffect(() => {
    const gained = room && !had.current;
    had.current = room;
    if (!gained || !inPlace) return;
    close(null);
    setTimeout(focusNoteIfLost, FOCUS_AFTER_MS);
  }, [room, inPlace, close]);
}
