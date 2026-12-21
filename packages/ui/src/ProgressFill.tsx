import { useEffect, useRef } from 'react';
import { Animated, Easing, type StyleProp, type ViewStyle } from 'react-native';
import { fillDuration } from './motion';
import { useReducedMotion } from './useReducedMotion';

/**
 * The filled part of a progress bar (premium pass SH3): it moves from where it was to the new value in 400 ms, eased
 * out; on arrival it is simply there, and with reduced motion it is the end state at once. The track and its
 * progressbar role stay with the caller.
 */
export function ProgressFill({ percent, style }: { percent: number; style?: StyleProp<ViewStyle> }) {
  const still = useReducedMotion();
  const width = useRef(new Animated.Value(percent)).current;
  const last = useRef<number | null>(null);
  useEffect(() => {
    const duration = fillDuration(last.current, percent, still);
    last.current = percent;
    if (!duration) {
      width.setValue(percent);
      return;
    }
    const run = Animated.timing(width, { toValue: percent, duration, easing: Easing.out(Easing.cubic), useNativeDriver: false });
    run.start();
    return () => run.stop();
  }, [percent, still, width]);
  return <Animated.View style={[style, { width: width.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'], extrapolate: 'clamp' }) }]} />;
}
