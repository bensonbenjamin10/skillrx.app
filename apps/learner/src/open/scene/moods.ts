import { useEffect, useSyncExternalStore } from 'react';

/**
 * What the screen in front asks of the scene behind the opening: how light the sky is (`dawn`, 0 to 1), how fast the
 * pages are read (`pace`, 1 is the scene's own; 0 holds the page in front), and whether its panel is up (the splash
 * waits for one). The scene stands under every step and is never drawn again between them, so it is told here.
 */
export interface Mood {
  dawn: number;
  pace: number;
}
interface Told extends Mood {
  panel: boolean;
  /** The splash has gone: panels may rise. */
  arrived: boolean;
  /** The splash's mark has reached its place at the top: the header takes over. */
  landed: boolean;
}

let told: Told = { dawn: 0, pace: 1, panel: false, arrived: false, landed: false };
const listeners = new Set<() => void>();
const tell = (change: Partial<Told>): void => {
  const next = { ...told, ...change };
  if (next.dawn === told.dawn && next.pace === told.pace && next.panel === told.panel && next.arrived === told.arrived && next.landed === told.landed) return;
  told = next;
  listeners.forEach((l) => l());
};
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

export const useMood = (): Told => useSyncExternalStore(subscribe, () => told, () => told);
export const setArrived = (): void => tell({ arrived: true });
/** The scene is met from inside the app (the first win): it is not the app opening, so no splash. */
export const skipSplash = (): void => tell({ arrived: true, landed: true });
export const setLanded = (): void => tell({ landed: true });

/** Sets the scene for the screen in front. `on`: it is in front (a step behind it on the stack says nothing). */
export function useSceneMood(mood: Mood, on: boolean, panel = true): void {
  const { dawn, pace } = mood;
  useEffect(() => {
    if (on) tell({ dawn, pace, panel });
  }, [dawn, pace, panel, on]);
}

/** The pages are read faster the more time a day she gives. */
export const paceOf = (minutes: number): number => (minutes <= 15 ? 0.55 : minutes <= 30 ? 1 : minutes <= 45 ? 1.5 : 2.1);
