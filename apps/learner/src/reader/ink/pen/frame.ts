import type { InkFrame } from '@skillrx/contracts';
import type { InkHere } from '../engine';

export type InkDevice = InkFrame['device'];

/**
 * The frame a change's strokes are written in (contracts `InkFrame`, M2): the column's width from `useInkHere()`, the
 * text scale, the platform, the reader's typography version, and the device from the layout seam. `drawn`: the width
 * the block's ink origin was measured at when the stroke was written (`OriginRect.width`, the very view the ink is
 * drawn over), recorded in `blockWidths` for every `px` block (R1-167 device check): the as-written decision then
 * compares that block's drawn width with its drawn width now, measured from the same view, never a column width read
 * one render apart from the layout the stroke was drawn over. A picture (`box` ink scales with it) has no entry. Null
 * where nothing can be written: the web (no writer in contract v2.1), or a column the contract does not take (under
 * 200 px).
 */
export function penFrame(here: InkHere, device: InkDevice, drawn?: { block: string; width: number }): InkFrame | null {
  if (here.platform === 'web') return null;
  const width = Math.round(here.columnWidth);
  const textScale = Math.round(here.textScale * 100) / 100;
  if (width < 200 || width > 4000 || textScale < 0.5 || textScale > 4) return null;
  const frame: InkFrame = { width, textScale, platform: here.platform, layout: here.layout, device };
  if (drawn) frame.blockWidths = { [drawn.block]: Math.min(20_000, Math.max(1, Math.round(drawn.width))) };
  return frame;
}
