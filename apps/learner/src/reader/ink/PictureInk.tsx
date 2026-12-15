import { InkLayer } from './InkLayer';
import { useBlockInk } from './useBlockInk';

/**
 * Her ink on a picture (`box` space): over the picture's drawn frame, scaled with it, so it stays on the same part of
 * the picture at any width. Laid round the picture's box (PictureFrame's `around`), not inside it, so ink a little
 * past the edge is not cut off. It never takes a touch, so "Tap to zoom" works through it.
 */
export function PictureInk({ block }: { block: string }) {
  const ink = useBlockInk(block);
  return ink ? <InkLayer ink={ink} space="box" /> : null;
}
