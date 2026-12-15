/**
 * Views registered by block while they are mounted. A view registers on mount and drops itself on unmount; a drop
 * takes away only its own entry, so a view that replaced it (a table that turned into cards) keeps its place.
 */
export interface Registry<T> {
  set: (key: string, value: T) => void;
  drop: (key: string, value: T) => void;
  get: (key: string) => T | undefined;
}

export function createRegistry<T>(): Registry<T> {
  const m = new Map<string, T>();
  return {
    set: (key, value) => void m.set(key, value),
    drop: (key, value) => void (m.get(key) === value && m.delete(key)),
    get: (key) => m.get(key),
  };
}

/**
 * The ONE place `px` ink of a block is measured from (M1): the ink layer's view, whose top left is the origin of every
 * `px` point the reader draws for that block, and that the pen (R1-167) writes from. For most blocks it lies over the
 * block's drawn view in `BlockView` (on phones, an edged box's view runs into the mark lane, and is measured from
 * there); for a table it lies over the scroll content, so ink moves with the columns; for a picture over its frame
 * (`box` ink). `own`: the view's width is the block's own drawn width, not the column's: the pen records it in the
 * frame's `blockWidths` (a table drawn as a grid). Column-bound blocks (an edged callout on a phone, a table as row
 * cards) have no entry: their width follows from the column's.
 */
export interface InkOrigin {
  view: unknown;
  own: boolean;
}
