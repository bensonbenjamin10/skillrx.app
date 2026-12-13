import type { Picked } from './anchor';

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
