import { createContext } from 'react';

/**
 * The room the wide card gives its words on a short window (`ConceptPeekFloat`): the record, definition and "Taught in"
 * scroll in it, while the name with its ✕ and the buttons stay in sight. `onWords`: the words' drawn and whole heights.
 */
export interface PeekRoom {
  maxHeight?: number;
  onWords: (drawn: number, whole: number) => void;
}

export const PeekRoomContext = createContext<PeekRoom | null>(null);
