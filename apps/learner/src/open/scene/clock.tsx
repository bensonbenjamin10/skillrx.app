import { useReducedMotion } from '@skillrx/ui';
import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Animated, Easing, Platform } from 'react-native';
import { MOVE_FROM, PAGE_COUNT, PAGE_MS, STILL_AT } from './track';

const WEB = Platform.OS === 'web';

interface Clock {
  /** The phone's clock, on the native driver. In a browser it is not run: each part runs on its own animation. */
  value: Animated.Value;
  pace: number;
  still: boolean;
  /** Where the browser's animations are now, in ms, so a part drawn later falls in step with the rest. */
  now: () => number;
  /** The page on top (phones: a view cannot be told ahead of time to pass over another). */
  front: number;
}

const SceneClock = createContext<Clock | null>(null);
const useClock = (): Clock => {
  const c = useContext(SceneClock);
  if (!c) throw new Error('a part of the scene is outside its clock');
  return c;
};
export const useSceneClock = (): Animated.Value => useClock().value;
export const useScenePace = (): Pick<Clock, 'pace' | 'still' | 'now'> => useClock();
export const useSceneFront = (): number => useClock().front;

/** Runs the scene's one clock at `pace` (0: the page in front waits), still where the doctor asked for less motion. */
export function SceneClockProvider({ pace, children }: { pace: number; children: ReactNode }) {
  const still = useReducedMotion();
  const value = useRef(new Animated.Value(STILL_AT)).current;
  const [front, setFront] = useState(0);
  const web = useRef({ at: 0, since: 0, pace: 1 }).current;

  useEffect(() => {
    if (!WEB) return;
    web.at += (performance.now() - web.since) * web.pace;
    web.since = performance.now();
    web.pace = pace;
  }, [pace, web]);

  useEffect(() => {
    if (WEB) return;
    if (still) {
      value.setValue(STILL_AT);
      setFront(0);
      return;
    }
    let live = true;
    let passing: ReturnType<typeof setTimeout> | undefined;
    // One page at a time, from wherever it stopped: a new pace carries on from the same moment.
    const run = (from: number) => {
      if (!live || pace <= 0) return;
      const page = Math.floor(from);
      const rate = PAGE_MS / pace;
      const passes = page + (1 + MOVE_FROM) / 2;
      setFront((from < passes ? page : page + 1) % PAGE_COUNT);
      if (from < passes) passing = setTimeout(() => setFront((page + 1) % PAGE_COUNT), (passes - from) * rate);
      Animated.timing(value, { toValue: page + 1, duration: (page + 1 - from) * rate, easing: Easing.linear, useNativeDriver: true }).start(({ finished }) => {
        if (!finished || !live) return;
        const next = (page + 1) % PAGE_COUNT;
        value.setValue(next);
        run(next);
      });
    };
    value.stopAnimation((at) => run(at >= PAGE_COUNT ? 0 : at));
    return () => {
      live = false;
      clearTimeout(passing);
    };
  }, [pace, still, value]);

  const clock = useMemo<Clock>(
    () => ({ value, pace, still, front, now: () => web.at + (web.since ? (performance.now() - web.since) * web.pace : 0) }),
    [value, pace, still, front, web],
  );
  return <SceneClock.Provider value={clock}>{children}</SceneClock.Provider>;
}
