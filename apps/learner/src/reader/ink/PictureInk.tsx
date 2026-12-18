import { PEN_ON } from './flag';
import { InkLayer } from './InkLayer';

/**
 * Her ink on a picture (`box` space): over the picture's drawn frame, scaled with it, so it stays on the same part of
 * the picture at any width. Laid round the picture's box (PictureFrame's `around`), not inside it, so ink a little
 * past the edge is not cut off. It never takes a touch, so "Tap to zoom" works through it. Nothing with the pen off.
 */
export function PictureInk({ block }: { block: string }) {
  return PEN_ON ? <InkLayer block={block} space="box" /> : null;
}
