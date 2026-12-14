import { useRef } from 'react';
import { shownUpTo } from './page';

/**
 * The last block the note shows, held while Listen holds the page (re-walk U2b): the value at the moment Listen began
 * stands until it lets go, growing only to what the voice said. `own` is the reader's rule (null: the whole note).
 */
export function useHeldPage(own: number | null, hold: boolean, heard: number | null): number | null {
  const at = useRef<number | null | undefined>(undefined);
  if (!hold) at.current = undefined;
  else if (at.current === undefined) at.current = own;
  return shownUpTo(own, at.current, heard);
}
