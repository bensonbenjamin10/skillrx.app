import type { InkFrame } from '@skillrx/contracts';
import type { InkHere } from '../engine';

export type InkDevice = InkFrame['device'];

/**
 * The frame a change's strokes are written in (contracts `InkFrame`, M2): the column's width from `useInkHere()` (the
 * same function the as-written decision reads, so the two never drift; review answer 3), the text scale, the platform,
 * the reader's typography version, and the device from the layout seam. `own`: a block in this change drawn at its own
 * width (a table drawn as a grid, `InkOrigin.own`), recorded in `blockWidths`; column-bound blocks get no entry
 * (`writtenWidth`). Null where nothing can be written: the web (no writer in contract v2.1), or a column the contract
 * does not take (under 200 px).
 */
export function penFrame(here: InkHere, device: InkDevice, own?: { block: string; width: number }): InkFrame | null {
  if (here.platform === 'web') return null;
  const width = Math.round(here.columnWidth);
  const textScale = Math.round(here.textScale * 100) / 100;
  if (width < 200 || width > 4000 || textScale < 0.5 || textScale > 4) return null;
  const frame: InkFrame = { width, textScale, platform: here.platform, layout: here.layout, device };
  if (own) frame.blockWidths = { [own.block]: Math.min(20_000, Math.max(1, Math.round(own.width))) };
  return frame;
}
