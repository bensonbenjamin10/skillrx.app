import { pickImageWidth, picturePath } from '@skillrx/contracts';
import { API_URL } from '../../../api';

/** A picture's pin as a note holds it. */
export interface Asset {
  sha256: string;
  width: number;
  height: number;
}

/**
 * The url of the stored size that covers a box `cssWidth` wide at the screen's `scale` (ADR-0008 §4): one rule with
 * the server, so the reader only ever asks for a size the library made. `pass` is the doctor's picture pass.
 */
export const pictureUrl = (asset: Asset, cssWidth: number, scale: number, pass: string): string =>
  `${API_URL}${picturePath(asset.sha256, pickImageWidth(asset.width, cssWidth, scale), pass)}`;

/**
 * The box a picture is drawn in: the column's width (on phones also the mark lane), its height by the picture's shape;
 * a picture taller than `maxHeight` is drawn at that height and narrower, keeping its shape.
 */
export function pictureBox(asset: Asset, width: number, maxHeight = Infinity): { width: number; height: number } {
  const height = Math.round((width * asset.height) / asset.width);
  if (height <= maxHeight) return { width, height };
  return { width: Math.round((maxHeight * asset.width) / asset.height), height: Math.round(maxHeight) };
}
