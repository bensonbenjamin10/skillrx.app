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
 * (`box` ink). `own`: the view's width is the block's own drawn width, not the column's (a table drawn as a grid). The
 * pen records every `px` block's drawn width in the frame's `blockWidths` (R1-167 device check), measured from this view.
 */
export interface InkOrigin {
  view: unknown;
  own: boolean;
}
