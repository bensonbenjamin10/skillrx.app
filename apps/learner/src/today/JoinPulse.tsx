import { joinsWeek, MOTION, useReducedMotion } from '@skillrx/ui';
import { type ReactNode, useLayoutEffect, useRef } from 'react';
import { Animated, Easing, Platform } from 'react-native';

const NATIVE = Platform.OS !== 'web';

/**
 * A day joining the week (premium pass SH3): when today turns from not read to read while the week is on screen (she
 * comes back to Today after reading), its dot pulses once (600 ms) and its tick comes in (240 ms). On arrival, or with
 * reduced motion, the day is simply done.
 */
export function JoinPulse({ active, children }: { active: boolean; children: (tick: Animated.Value) => ReactNode }) {
  const still = useReducedMotion();
  const was = useRef<boolean | null>(null);
  const scale = useRef(new Animated.Value(1)).current;
  const tick = useRef(new Animated.Value(1)).current;
  // Before paint, so the tick never shows for a frame before it comes in.
  useLayoutEffect(() => {
    const pulse = joinsWeek(was.current, active, still);
    was.current = active;
    if (!pulse) return;
    tick.setValue(0);
    const half = MOTION.pulse / 2;
    const run = Animated.parallel([
      Animated.sequence([
        Animated.timing(scale, { toValue: 1.18, duration: half, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }),
        Animated.timing(scale, { toValue: 1, duration: half, easing: Easing.inOut(Easing.cubic), useNativeDriver: NATIVE }),
      ]),
      Animated.timing(tick, { toValue: 1, duration: MOTION.tick, delay: half / 2, easing: Easing.out(Easing.cubic), useNativeDriver: NATIVE }),
    ]);
    run.start();
    return () => {
      run.stop();
      scale.setValue(1);
      tick.setValue(1);
    };
  }, [active, still, scale, tick]);
  // Only the tick comes in; the dot itself pulses.
  return <Animated.View style={{ transform: [{ scale }] }}>{children(tick)}</Animated.View>;
}
