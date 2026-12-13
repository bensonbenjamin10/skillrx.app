import { useSyncExternalStore } from 'react';

/**
 * Whose tip shows, when more than one tab asks (the keyboard on one tab, the mouse resting on another): one tip at a
 * time, the one asked for last. When that one goes, the earlier one that still asks shows again.
 */
const asking = new Map<string, number>();
const listeners = new Set<() => void>();
let count = 0;

/** A tab starts or stops asking for its tip. Asking again while already asking keeps its place. */
export function askTip(id: string, wants: boolean): void {
  if (wants === asking.has(id)) return;
  if (wants) asking.set(id, ++count);
  else asking.delete(id);
  for (const tell of listeners) tell();
}

/** The tab whose tip shows now, or null. */
export function tipTurn(): string | null {
  let turn: string | null = null;
  let latest = 0;
  for (const [id, at] of asking) {
    if (at > latest) {
      latest = at;
      turn = id;
    }
  }
  return turn;
}

const subscribe = (tell: () => void): (() => void) => {
  listeners.add(tell);
  return () => void listeners.delete(tell);
};

export const useTipTurn = (): string | null => useSyncExternalStore(subscribe, tipTurn, () => null);
