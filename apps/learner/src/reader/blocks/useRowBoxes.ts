import { useCallback, useRef, useState } from 'react';

/**
 * A row's top below the table's first line, and its height, from the heights of the header row (`null`) and of the
 * rows in order; null until the header and every row above it are laid out, or when the table has no such row. Pure.
 */
export function rowBox(heights: ReadonlyMap<string | null, number>, rows: ReadonlyArray<{ id: string }>, id: string): { y: number; height: number } | null {
  let y = heights.get(null);
  if (y === undefined) return null;
  for (const r of rows) {
    const height = heights.get(r.id);
    if (height === undefined) return null;
    if (r.id === id) return { y, height };
    y += height;
  }
  return null;
}

/**
 * Where each row of a drawn table is inside it, from the rows' heights alone (a row pushed down by one above it does
 * not report a new place on the web; every height stays current): the header row, then the rows in order. `watch`:
 * something is drawn from the boxes now, so a row changing height draws again; otherwise the heights are only kept.
 */
export function useRowBoxes(rows: ReadonlyArray<{ id: string }>, watch: boolean) {
  const heights = useRef(new Map<string | null, number>());
  const [, redraw] = useState(0);
  const watching = useRef(watch);
  watching.current = watch;
  /** A row was laid out (`id` null: the header row). */
  const onRow = useCallback((id: string | null, height: number) => {
    if (heights.current.get(id) === height) return;
    heights.current.set(id, height);
    if (watching.current) redraw((n) => n + 1);
  }, []);
  /** The row's top below the table's first line, and its height; null until every row above it is laid out. */
  const boxOf = (id: string) => rowBox(heights.current, rows, id);
  return { onRow, boxOf };
}
