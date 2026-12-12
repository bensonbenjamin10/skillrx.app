import { imagePath, pickImageWidth } from '@skillrx/contracts';
import { API_URL } from '../../../api';

/** A picture's pin as a note holds it. */
export interface Asset {
  sha256: string;
  width: number;
  height: number;
}

/**
 * The url of the stored size that covers a box `cssWidth` wide at the screen's `scale` (ADR-0008 §4): one rule with
 * the server, so the reader only ever asks for a size the library made.
 */
export const pictureUrl = (asset: Asset, cssWidth: number, scale: number): string =>
  `${API_URL}${imagePath(asset.sha256, pickImageWidth(asset.width, cssWidth, scale))}`;

/** The box a picture is drawn in: the column's width (on phones also the mark lane), its height by the picture's shape. */
export const pictureBox = (asset: Asset, width: number): { width: number; height: number } => ({ width, height: Math.round((width * asset.height) / asset.width) });
