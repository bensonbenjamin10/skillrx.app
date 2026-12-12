import { useReaderLayout } from '@skillrx/ui';

/**
 * Where a picture sits in the note (boards "Reader with media"): on phones it runs into the margin-mark lane, the full
 * width between the gutters, and its caption stays inset to the text's edge; on tablet and web it is the column's width.
 * A picture is never taller than 1.25 times its width's box (a portrait scan is drawn narrower, centred).
 */
export function usePictureWidth(): { width: number; shift: number; inset: number; maxHeight: number } {
  const { contentWidth, markLane } = useReaderLayout();
  const width = contentWidth + markLane;
  return { width, shift: -markLane, inset: markLane, maxHeight: Math.round(width * 1.25) };
}
