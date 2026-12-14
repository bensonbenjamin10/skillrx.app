import { useReaderLayout } from '@skillrx/ui';
import { boxPad } from './boxEdge';

/** A box's side padding in this window, where it fills the mark lane ({@link boxPad}); `undefined` where it keeps its own. */
export function useBoxPad(border = 0): number | undefined {
  return boxPad(useReaderLayout().markLane, border);
}
