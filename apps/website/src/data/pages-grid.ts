export interface Grid {
  /** A page's width; its height is `PAGE_TALL` times that. */
  size: number;
  cols: number;
  step: number;
  rowStep: number;
  height: number;
}

export const PAGE_TALL = 1.3;
const GAP = 1.28;
const ROW = 1.62;

/** The widest pages that keep a field of `total` of them to a calm height at this width. */
export function gridFor(total: number, width: number): Grid {
  const tallest = width < 520 ? 330 : 370;
  const colsAt = (s: number) => Math.max(1, Math.floor((width + s * (GAP - 1)) / (s * GAP)));
  let size = 62;
  while (size > 6 && Math.ceil(total / colsAt(size)) * size * ROW > tallest) size -= 0.5;
  const cols = colsAt(size);
  const rows = Math.ceil(total / cols);
  return { size, cols, step: cols > 1 ? (width - size) / (cols - 1) : 0, rowStep: size * ROW, height: rows * size * ROW - size * (ROW - PAGE_TALL) + 2 };
}
