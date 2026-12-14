import { useReaderLayout } from '@skillrx/ui';
import { createContext, useContext } from 'react';
import { boxPad } from './boxEdge';

/** True for what is drawn inside another box (a quick check in a case's step): it fills no lane, so it keeps its own padding. */
export const InsideBox = createContext(false);

/** A box's side padding in this window, where it fills the mark lane ({@link boxPad}); `undefined` where it keeps its own. */
export function useBoxPad(border = 0): number | undefined {
  const lane = useReaderLayout().markLane;
  return boxPad(useContext(InsideBox) ? 0 : lane, border);
}
