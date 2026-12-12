/** Where the zoom chip sits on a picture. */
export type Corner = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

const CORNERS: readonly Corner[] = ['bottom-right', 'bottom-left', 'top-right', 'top-left'];
/** The chip's room: "Tap to zoom" at label size, 44 high, 10 from the edges. Generous, so a long word still fits. */
const CHIP = { width: 140, height: 44, margin: 10 } as const;
const HIT = 44;

/**
 * The first corner, bottom-right first, where the chip covers no pin's 44-point target, so a pin is never under it.
 * When every corner has a pin, the one covering fewest.
 */
export function chipCorner(pins: ReadonlyArray<{ x: number; y: number }>, box: { width: number; height: number }): Corner {
  const covered = (c: Corner): number => {
    const right = c.endsWith('right');
    const bottom = c.startsWith('bottom');
    const x0 = right ? box.width - CHIP.margin - CHIP.width : CHIP.margin;
    const y0 = bottom ? box.height - CHIP.margin - CHIP.height : CHIP.margin;
    return pins.filter((p) => {
      const px = p.x * box.width;
      const py = p.y * box.height;
      return px + HIT / 2 > x0 && px - HIT / 2 < x0 + CHIP.width && py + HIT / 2 > y0 && py - HIT / 2 < y0 + CHIP.height;
    }).length;
  };
  let best: Corner = CORNERS[0]!;
  let least = Infinity;
  for (const c of CORNERS) {
    const n = covered(c);
    if (n === 0) return c;
    if (n < least) [best, least] = [c, n];
  }
  return best;
}
