import { createContext, useContext } from 'react';

/**
 * The way from the note to My marks: the tab on a kept whole thing is a button that opens its mark there ("Keep them"
 * rule 8). `key`: `markKey` of the mark's place. Null outside a note that has My marks.
 */
export interface MarksDoor {
  open: (key: string) => void;
  /** The tab's name: "Kept from Rx: Row, Inflammatory. Opens in My marks". */
  nameOf: (key: string, rx: boolean) => string;
}
export const MarksDoorContext = createContext<MarksDoor | null>(null);
export const useMarksDoor = (): MarksDoor | null => useContext(MarksDoorContext);
