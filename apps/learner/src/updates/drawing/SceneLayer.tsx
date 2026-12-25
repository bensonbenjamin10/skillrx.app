import type { Layer, Scene, Step } from '@skillrx/contracts';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';
import { ShapeView } from './shapes';
import { coverOf, standOf } from './stand';

const NATIVE = Platform.OS !== 'web';
/** The approved board's timing: a thing moves in 0.9 s and shows or fades in 0.5 s. */
const MOVE_MS = 900;
const FADE_MS = 500;

/** One layer of a drawing in its box, gliding to where the step puts it (at once when the doctor asked for less motion). */
export function SceneLayer({ scene, layer, step, width, height, still }: { scene: Scene; layer: Layer; step: Step | null; width: number; height: number; still: boolean }) {
  const { scale, left, top } = coverOf(scene, width, height);
  const { dx, dy, show, say } = standOf(layer, step);
  const x = useRef(new Animated.Value(dx * scale)).current;
  const y = useRef(new Animated.Value(dy * scale)).current;
  const shown = useRef(new Animated.Value(show)).current;
  const size = useRef(scale);
  useEffect(() => {
    // A window that changed size puts everything in place at once: only a step glides.
    const at = still || size.current !== scale;
    size.current = scale;
    const to = (v: Animated.Value, toValue: number, duration: number) => Animated.timing(v, { toValue, duration: at ? 0 : duration, easing: Easing.inOut(Easing.ease), useNativeDriver: NATIVE });
    const run = Animated.parallel([to(x, dx * scale, MOVE_MS), to(y, dy * scale, MOVE_MS), to(shown, show, FADE_MS)]);
    run.start();
    return () => run.stop();
  }, [dx, dy, show, scale, still, x, y, shown]);
  const c = layer.clip;
  const window_ = c ? { left: left + c.x * scale, top: top + c.y * scale, width: c.w * scale, height: c.h * scale, borderRadius: (c.r ?? 0) * scale } : { left: 0, top: 0, width, height };
  return (
    <View pointerEvents="none" style={[styles.window, window_]}>
      <Animated.View style={{ position: 'absolute', left: -window_.left, top: -window_.top, width, height, opacity: shown, transform: [{ translateX: x }, { translateY: y }] }}>
        <Svg width={width} height={height} viewBox={`0 0 ${scene.w} ${scene.h}`} preserveAspectRatio="xMidYMid slice" style={styles.free}>
          {layer.shapes.map((s, i) => (
            <ShapeView key={i} shape={s} say={say} />
          ))}
        </Svg>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  window: { position: 'absolute', overflow: 'hidden' },
  // What a layer draws past the drawing's edge may move into it.
  free: { overflow: 'visible' },
});
