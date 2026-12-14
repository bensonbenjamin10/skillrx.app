import type { NoteToastLine } from '../NoteToast';

/** The reader's own slot over the foot of the note: a line put there stays its owner's until `onGone`. */
export type SayInSlot = (line: NoteToastLine | null, onGone?: () => void) => void;

/**
 * Answers in order, per concept: each request takes a turn, and only the newest turn for its concept may change what
 * she sees (an answer that comes late, after she has undone or saved again, is dropped).
 */
export function makeTurns(): (slug: string) => () => boolean {
  const last = new Map<string, number>();
  return (slug) => {
    const n = (last.get(slug) ?? 0) + 1;
    last.set(slug, n);
    return () => last.get(slug) === n;
  };
}

/**
 * Save as card's line in the reader's slot, owned line by line: taking it away (`put(null)`) clears the slot only while
 * the line standing there is still one of ours, never another owner's.
 */
export function makeSlotOwner(say: SayInSlot): { put: (line: NoteToastLine | null) => void; owns: () => boolean } {
  let mine: object | null = null;
  return {
    put(line) {
      if (!line) {
        if (!mine) return;
        mine = null;
        return say(null);
      }
      const token = {};
      mine = token;
      say(line, () => {
        if (mine === token) mine = null;
      });
    },
    owns: () => mine !== null,
  };
}
