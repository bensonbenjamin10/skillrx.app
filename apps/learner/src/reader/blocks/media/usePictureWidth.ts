import { useReaderLayout } from '@skillrx/ui';

/**
 * A picture is as wide as the note's column, and never taller than 1.25 times that (a portrait scan is drawn narrower,
 * centred).
 */
export function usePictureWidth(): { width: number; maxHeight: number } {
  const { contentWidth: width } = useReaderLayout();
  return { width, maxHeight: Math.round(width * 1.25) };
}
