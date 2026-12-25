import type { ReactNode } from 'react';
import { Animated, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

/** Its children uncovered from their left as `on` goes from 0 to 1, on the native driver: a window sliding over a still picture. */
export function Wipe({ on, width, style, children }: { on: Animated.Value; width: number; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const out = on.interpolate({ inputRange: [0, 1], outputRange: [-width, 0] });
  const back = on.interpolate({ inputRange: [0, 1], outputRange: [width, 0] });
  return (
    <Animated.View pointerEvents="none" style={[styles.window, { width, transform: [{ translateX: out }] }, style]}>
      <Animated.View style={{ width, transform: [{ translateX: back }] }}>{children}</Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ window: { overflow: 'hidden' } });
