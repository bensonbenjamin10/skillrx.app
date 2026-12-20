import type { InkSize } from './plan';

/**
 * Ink layers measured again, taken into the sizes the ink is planned at (R1-175). A block measured for the first time,
 * and a block on screen or near it (`near`), is taken at once, as before; a block far off the screen whose layer only
 * changed size (a window resized to another column) waits for the next frame (`rest`), so the blocks she is looking at
 * are planned and drawn first. A size equal to the one held changes nothing: the same `sizes` comes back, and nothing
 * is drawn again. Pure.
 */
export function takeSizes(
  sizes: ReadonlyMap<string, InkSize>,
  measured: ReadonlyMap<string, InkSize>,
  near?: (block: string) => boolean,
): { sizes: ReadonlyMap<string, InkSize>; rest: Map<string, InkSize> } {
  let next: Map<string, InkSize> | null = null;
  const rest = new Map<string, InkSize>();
  for (const [block, s] of measured) {
    const was = sizes.get(block);
    if (was && was.width === s.width && was.height === s.height) continue;
    if (was && near && !near(block)) {
      rest.set(block, s);
      continue;
    }
    next ??= new Map(sizes);
    next.set(block, s);
  }
  return { sizes: next ?? sizes, rest };
}
