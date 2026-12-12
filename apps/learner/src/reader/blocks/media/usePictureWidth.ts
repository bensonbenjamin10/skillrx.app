import { useReaderLayout } from '@skillrx/ui';

/**
 * Where a picture sits in the note (boards "Reader with media"): on phones it runs into the margin-mark lane, the full
 * width between the gutters, and its caption stays inset to the text's edge; on tablet and web it is the column's width.
 */
export function usePictureWidth(): { width: number; shift: number; inset: number } {
  const { contentWidth, markLane } = useReaderLayout();
  return { width: contentWidth + markLane, shift: -markLane, inset: markLane };
}
