import type { PenStore } from '../pen/store';

/**
 * The note's store with the note-full rule (R1-168): while the server has refused a stroke for the note's limit, a
 * change that adds strokes is not made (the line "This note is full of ink. Erase some to write more." stays up), and
 * erasing, Undo and Redo go on as before. The server stays the judge: this only stops sending what it has just refused,
 * and the rule is lifted by any erase or Undo of added strokes (`InkSaver.roomMade`). The pen reads `full` too, so a
 * stroke is not even drawn live while the note is full (review L6).
 */
export function gatedStore(store: PenStore, full: () => boolean): PenStore {
  return { ...store, full, make: (c) => (c.body.add && full() ? undefined : store.make(c)) };
}
