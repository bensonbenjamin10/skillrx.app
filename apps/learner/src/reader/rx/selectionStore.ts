import { anchorKey, type Picked } from './anchor';

/** A selection in the note and where it is in the window, so the bar can sit above it. */
export interface SelectionAt {
  picked: Picked;
  at: { x: number; top: number; bottom: number };
}

export interface SelectionStore {
  get(): SelectionAt | null;
  set(s: SelectionAt | null): void;
  subscribe(fn: () => void): () => void;
}

/**
 * The doctor's selection, held outside React's tree: it changes on every move of a drag, and only the bar (and, in the
 * apps, the one tinted part) may draw again for it, never the note.
 */
export function createSelectionStore(): SelectionStore {
  let now: SelectionAt | null = null;
  const fns = new Set<() => void>();
  return {
    get: () => now,
    set: (s) => {
      if (s === now) return;
      now = s;
      fns.forEach((fn) => fn());
    },
    subscribe: (fn) => {
      fns.add(fn);
      return () => void fns.delete(fn);
    },
  };
}

/**
 * How much of the part `key` is selected now, as one string (so a part draws again only when its own share changes):
 * '' none, 'all' the whole part, 'from-to' a word range of it (the pen's lasso selects the words it caught, R1-169).
 */
export function selectedOn(s: SelectionAt | null, key: string): string {
  if (!s || anchorKey(s.picked.anchor) !== key) return '';
  const r = s.picked.anchor.range;
  return r ? `${r[0]}-${r[1]}` : 'all';
}
