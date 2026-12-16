import { Canvas, DashPathEffect, Path } from '@shopify/react-native-skia';
import { useEffect, useRef, useSyncExternalStore } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useReaderTheme } from '../../theme';
import { inkPath } from '../engine';
import type { Signal } from '../pen/store';
import { LOOP_DASH, LOOP_FADE_OUT_MS, LOOP_WASH_OPACITY, LOOP_WIDTH } from './look';
import { boundsOf } from './loop';
import type { LassoShown } from './useLasso';

/** Room round the loop's box for its line. */
const PAD = 4;

/**
 * The loop on the note after she lifts the pen (R1-169, iOS and Android; boards PenLassoTablet, PenLassoStates): a thin
 * dashed line in the reader's ink, closed, with a faint wash inside when it caught something. Drawn inside the pen's
 * surface, in its px, so it scrolls with the note; a canvas only as big as the loop, taking no touch. A loop with no pill
 * fades out when it goes (`fading`, review L6).
 */
export function LassoLoop({ shown }: { shown: Signal<LassoShown | null> }) {
  const t = useReaderTheme();
  const s = useSyncExternalStore(shown.subscribe, shown.get);
  const opacity = useRef(new Animated.Value(1)).current;
  const fading = !!s?.fading;
  useEffect(() => {
    if (!fading) return opacity.setValue(1);
    const run = Animated.timing(opacity, { toValue: 0, duration: LOOP_FADE_OUT_MS, useNativeDriver: true });
    run.start();
    return () => run.stop();
  }, [fading, opacity]);
  const b = s ? boundsOf(s.loop) : null;
  if (!s || !b) return null;
  const d = `${inkPath(s.loop.map((p) => ({ x: p.x - b.x + PAD, y: p.y - b.y + PAD })))} Z`;
  const box = { left: b.x - PAD, top: b.y - PAD, width: b.width + 2 * PAD, height: b.height + 2 * PAD };
  return (
    <Animated.View pointerEvents="none" style={[styles.box, box, { opacity }]}>
      <Canvas style={StyleSheet.absoluteFill} opaque={false} android={{ surfaceType: 'TextureView' }} pointerEvents="none">
        {s.pill.kind === 'actions' ? <Path path={d} style="fill" color={t.ink} opacity={LOOP_WASH_OPACITY} /> : null}
        <Path path={d} style="stroke" color={t.ink} strokeWidth={LOOP_WIDTH} strokeJoin="round">
          <DashPathEffect intervals={LOOP_DASH} />
        </Path>
      </Canvas>
    </Animated.View>
  );
}

const styles = StyleSheet.create({ box: { position: 'absolute' } });
