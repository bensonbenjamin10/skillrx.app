import { useState } from 'react';

/** A line's action takes no tap for this long after it comes: a second tap where the pill's button stood cannot hit it. */
export const TOAST_GUARD_MS = 400;
export const takesTap = (since: number, now: number): boolean => now - since >= TOAST_GUARD_MS;

/** A line for the note's own floating slot, from something that has closed (My marks, after a removal that failed). */
export interface SaidLine {
  lead: string;
  text: string;
}

/**
 * The reader's toasts, kept to one at a time (board KeepStatesAnswers; My marks' design pass M3): a toast with Undo
 * over the note and another in My marks would be two Undos for one act. Whoever shows a toast takes the slot, and the
 * one that stood is told to go, which settles what it was holding (a kept batch stays kept, a held removal is sent).
 * `say` puts a line in the note's own floating slot, for an owner that is no longer on screen.
 */
export interface NoteToasts {
  /** `dismiss` ends the caller's own toast when another takes the slot. Taking it again with the same function ends nothing. */
  take: (dismiss: () => void) => void;
  say: (line: SaidLine) => void;
  /** The note's floating slot listens for `say`; returns the way to stop. */
  listen: (hear: (line: SaidLine) => void) => () => void;
}

export function makeNoteToasts(): NoteToasts {
  let standing: (() => void) | null = null;
  let hearer: ((line: SaidLine) => void) | null = null;
  return {
    take(dismiss) {
      const was = standing;
      standing = dismiss;
      if (was && was !== dismiss) was();
    },
    say: (line) => hearer?.(line),
    listen(hear) {
      hearer = hear;
      return () => {
        if (hearer === hear) hearer = null;
      };
    },
  };
}

/** One for the open note. */
export function useNoteToasts(): NoteToasts {
  return useState(makeNoteToasts)[0];
}
