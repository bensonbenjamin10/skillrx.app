import { useEffect, useMemo, useRef } from 'react';
import { Animated, Easing } from 'react-native';
import type { MoverProps } from './moverProps';
import type { Pose } from './track';

/** Takes what is in it along a track: one clock on the native driver, and every place read from it, so it never waits on our code. */
export function Mover({ track, secs, scale, pivot, playing, width, height, children }: MoverProps) {
  const clock = useRef(new Animated.Value(0)).current;
  const at = useRef(0);
  useEffect(() => {
    if (!playing) return;
    const run = Animated.timing(clock, { toValue: 1, duration: (1 - at.current) * secs * 1000, easing: Easing.linear, useNativeDriver: true });
    run.start();
    // Stopping tells where it stood, and the next play goes on from there.
    return () => clock.stopAnimation((v) => (at.current = v));
  }, [playing, secs, clock]);
  const style = useMemo(() => {
    const line = (of: (p: Pose) => number) => clock.interpolate({ inputRange: track.at, outputRange: track.poses.map(of), extrapolate: 'clamp' });
    return {
      opacity: line((p) => p.show),
      transform: [
        { translateX: line((p) => p.x * scale) },
        { translateY: line((p) => p.y * scale) },
        { rotate: clock.interpolate({ inputRange: track.at, outputRange: track.poses.map((p) => `${p.turn}deg`), extrapolate: 'clamp' }) },
        { scaleX: line((p) => p.sx) },
        { scaleY: line((p) => p.sy) },
      ],
    };
  }, [track, scale, clock]);
  return (
    <Animated.View pointerEvents="none" style={[{ position: 'absolute', left: 0, top: 0, width, height, transformOrigin: [pivot.x, pivot.y, 0] }, style]}>
      {children}
    </Animated.View>
  );
}
