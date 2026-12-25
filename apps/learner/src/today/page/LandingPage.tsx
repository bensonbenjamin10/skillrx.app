import { color, openNotes } from '@skillrx/tokens';
import { useEffect, useRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import type { Box } from './boxes';

const LAND_MS = 900;
const LINES = Array.from({ length: 8 }, (_, i) => i);

/**
 * The note she just finished, as a page over the whole of Today that shrinks into today's place in the week. `to` null:
 * Today is still reading the new day, and the page waits over it.
 */
export function LandingPage({ over, to, onLanded }: { over: Pick<Box, 'width' | 'height'> | null; to: Box | null; onLanded: () => void }) {
  const at = useRef(new Animated.Value(0)).current;
  const done = useRef(onLanded);
  done.current = onLanded;
  const flying = !!over && !!to;
  useEffect(() => {
    if (!flying) return;
    const run = Animated.timing(at, { toValue: 1, duration: LAND_MS, easing: Easing.bezier(0.45, 0, 0.25, 1), useNativeDriver: false });
    run.start(({ finished }) => finished && done.current());
    return () => run.stop();
  }, [flying, at]);
  const w = over?.width ?? 0;
  const h = over?.height ?? 0;
  const half = { width: w * 0.4, height: w * 0.52 };
  const go = (a: number, m: number, b: number) => at.interpolate({ inputRange: [0, 0.45, 1], outputRange: [a, m, b] });
  const place = over && to
    ? {
        left: go(0, (w - half.width) / 2, to.x), top: go(0, h * 0.2, to.y), width: go(w, half.width, to.width), height: go(h, half.height, to.height),
        borderRadius: go(0, 14, 7), transform: [{ rotate: at.interpolate({ inputRange: [0, 0.45, 1], outputRange: ['0deg', '-6deg', '0deg'] }) }],
      }
    : styles.whole;
  return (
    <Animated.View aria-hidden pointerEvents="none" style={[styles.page, place]}>
      {LINES.map((i) => <View key={i} style={[styles.line, { top: `${14 + i * 9.5}%` }, i === 0 && styles.marked]} />)}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  page: { position: 'absolute', overflow: 'hidden', backgroundColor: color.surface, boxShadow: `0px 12px 30px ${openNotes.shadow}` } as object,
  whole: { top: 0, right: 0, bottom: 0, left: 0 },
  // Shares of the page as it is now, so they shrink with it (padding would be a share of what holds the page).
  line: { position: 'absolute', left: '12%', width: '76%', height: '3.5%', borderRadius: 4, backgroundColor: openNotes.tileDeep },
  marked: { width: '47%', backgroundColor: openNotes.sun },
});
