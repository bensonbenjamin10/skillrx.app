import { useMemo, type ReactNode } from 'react';
import { Animated, type StyleProp, type ViewStyle } from 'react-native';
import { useSceneClock } from './clock';
import { KNOTS, movesAt, type Moves, type Track } from './track';

export interface MovingProps {
  /** Where it is at each moment. Keep the same function while nothing it depends on has changed. */
  track: Track;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** A part of the scene that follows its track: here on the phone's native driver; in a browser, its own (Moving.web). */
export function Moving({ track, style, children }: MovingProps) {
  const clock = useSceneClock();
  const moves = useMemo(() => {
    const at = movesAt(track);
    const channel = (k: keyof Moves) => (at[0]![k] === undefined ? null : clock.interpolate({ inputRange: [...KNOTS], outputRange: at.map((m) => m[k]!) }));
    const turn = at[0]!.rotate === undefined ? null : clock.interpolate({ inputRange: [...KNOTS], outputRange: at.map((m) => `${m.rotate}rad`) });
    const [x, y, scale, scaleX, opacity] = [channel('x'), channel('y'), channel('scale'), channel('scaleX'), channel('opacity')];
    const transform = [x && { translateX: x }, y && { translateY: y }, turn && { rotate: turn }, scale && { scale }, scaleX && { scaleX }].filter((t) => t !== null);
    return { ...(opacity ? { opacity } : null), ...(transform.length ? { transform } : null) };
  }, [clock, track]);
  return <Animated.View style={[style, moves as object]}>{children}</Animated.View>;
}
