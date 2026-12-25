import { useReducedMotion } from '@skillrx/ui';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform } from 'react-native';

export const NATIVE = Platform.OS !== 'web';

/** The pages already met in this run of the app: a page comes up and is marked once, not on every visit to the tab. */
const met = new Set<string>();

export interface Arrival {
  /** The page in front coming up, and the two behind it fanning out: 0 to 1. */
  lift: Animated.Value;
  fan: Animated.Value;
  /** The highlighter over its key words, and its figure drawing itself: 0 to 1. */
  mark: Animated.Value;
  draw: Animated.Value;
}

const ease = Easing.bezier(0.2, 0.9, 0.3, 1);

/** The one movement of Today's pages as the doctor arrives. `key` names the page; met before, or asked for less motion, it is simply there. */
export function useArrival(key: string): Arrival {
  const still = useReducedMotion();
  const plays = !still && !met.has(key);
  const a = useRef<Arrival>(null as unknown as Arrival);
  const from = plays ? 0 : 1;
  a.current ??= { lift: new Animated.Value(from), fan: new Animated.Value(from), mark: new Animated.Value(from), draw: new Animated.Value(from) };
  useEffect(() => {
    const v = a.current;
    if (still || met.has(key)) {
      for (const x of Object.values(v)) x.setValue(1);
      return;
    }
    met.add(key);
    for (const x of Object.values(v)) x.setValue(0);
    const to = (x: Animated.Value, duration: number, delay: number, easing = ease) => Animated.timing(x, { toValue: 1, duration, delay, easing, useNativeDriver: NATIVE });
    const run = Animated.parallel([to(v.lift, 650, 0), to(v.fan, 750, 120), to(v.mark, 1000, 700, Easing.inOut(Easing.quad)), to(v.draw, 1500, 1200, Easing.out(Easing.quad))]);
    run.start();
    return () => {
      run.stop();
      for (const x of Object.values(v)) x.setValue(1);
    };
  }, [key, still]);
  return a.current;
}
