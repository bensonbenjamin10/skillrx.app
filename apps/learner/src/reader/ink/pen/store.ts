import { made, NO_STEPS, redo, undo, type LocalChange, type PenSteps } from './steps';

/**
 * The note's local ink changes (one store per open note): THE place saving plugs in (R1-168, `../save/usePenSaving`).
 * Saving subscribes here and hands every change at a step it has not handed yet to the app's ink queue, which sends it
 * (`PUT /v1/learning/ink/changes/:id`, or the sync route for several), keeps it on the device until taken, and shows it
 * from there when the note is opened again. The store keeps its changes for the session (Undo and Redo after a save).
 */
export interface PenStore {
  get: () => PenSteps;
  make: (c: LocalChange) => void;
  undo: () => void;
  redo: () => void;
  /** The note is full of ink (R1-168, `save/gate`): the pen draws no new stroke, not even live. Absent: never full. */
  full?: () => boolean;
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
