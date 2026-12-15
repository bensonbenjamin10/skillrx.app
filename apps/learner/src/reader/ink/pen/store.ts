import { made, NO_STEPS, redo, undo, type LocalChange, type PenSteps } from './steps';

/**
 * The note's local ink changes (one store per open note): THE place saving plugs in (part 3, R1-168). Part 3
 * subscribes here and, for every change whose `step` it has not sent, sends `wire(change)` to
 * `PUT /v1/learning/ink/changes/:id` (or queues it offline and syncs it), keeps the list across a restart, and drops a
 * change once the list it reloads holds what it made. Until then strokes live only in this session.
 */
export interface PenStore {
  get: () => PenSteps;
  make: (c: LocalChange) => void;
  undo: () => void;
  redo: () => void;
  /** Called after every change to the steps; returns the way to stop. */
  subscribe: (listener: () => void) => () => void;
}

export function createPenStore(): PenStore {
  let steps = NO_STEPS;
  const listeners = new Set<() => void>();
  const set = (next: PenSteps) => {
    if (next === steps) return;
    steps = next;
    for (const l of [...listeners]) l();
  };
  return {
    get: () => steps,
    make: (c) => set(made(steps, c)),
    undo: () => set(undo(steps)),
    redo: () => set(redo(steps)),
    subscribe: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}

/** One value that changes outside React, read with `useSyncExternalStore` by the one view that needs it (review M2). */
export interface Signal<T> {
  get: () => T;
  set: (next: T) => void;
  subscribe: (listener: () => void) => () => void;
}

export function createSignal<T>(first: T): Signal<T> {
  let value = first;
  const listeners = new Set<() => void>();
  return {
    get: () => value,
    set: (next) => {
      if (next === value) return;
      value = next;
      for (const l of [...listeners]) l();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
  };
}
