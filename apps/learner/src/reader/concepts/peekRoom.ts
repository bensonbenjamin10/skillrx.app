import { createContext } from 'react';

/**
 * The room the wide card gives its words on a short window (`ConceptPeekFloat`): the record, definition and "Taught in"
 * scroll in it, while the name with its ✕ and the buttons stay in sight. `onWords`: the words' drawn and whole heights.
 */
export interface PeekRoom {
  maxHeight?: number;
  onWords: (drawn: number, whole: number) => void;
  /** Where "Taught in" starts within the words: a cut never falls in the blank above it. */
  onTail: (y: number) => void;
}

/** The gap between the words' lines (`PeekWords`'s gap) and how far into a line a cut goes, so a part of it shows. */
const GAP = 12;
const INTO = 10;

/**
 * The words' room, moved off a blank: a cut in the gap above "Taught in" (or its first few points) would leave only
 * empty paper under the fade, so it goes back into the line before, whose top then shows that there is more.
 */
export function wordsRoom(room: number | undefined, tail: number): number | undefined {
  if (room === undefined || tail <= 0) return room;
  return room >= tail - GAP && room < tail + INTO ? Math.max(0, tail - GAP - INTO) : room;
}

export const PeekRoomContext = createContext<PeekRoom | null>(null);
