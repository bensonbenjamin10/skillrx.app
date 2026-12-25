import type { Layer, Scene, Step } from '@skillrx/contracts';
import { memo, useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg from 'react-native-svg';
import { ShapeView } from './shapes';
import { coverOf, standOf } from './stand';

const WEB = Platform.OS === 'web';
/** A thing moves in 0.6 s, quick off the mark and soft to land, and shows or fades in 0.35 s (Benson, 25 Dec 2026: the board's 0.9 s felt slow). */
const MOVE_MS = 600;
const FADE_MS = 350;
const CURVE = [0.22, 1, 0.36, 1] as const;

interface Props {
  scene: Scene;
  layer: Layer;
  step: Step | null;
  width: number;
  height: number;
  still: boolean;
}

/** One layer of a drawing in its box, gliding to where the step puts it (at once when the doctor asked for less motion). */
export function SceneLayer({ scene, layer, step, width, height, still }: Props) {
  const { scale, left, top } = coverOf(scene, width, height);
  const { dx, dy, show, say } = standOf(layer, step);
  const glide = useGlide(dx * scale, dy * scale, show, scale, still);
  const c = layer.clip;
  const window_ = c ? { left: left + c.x * scale, top: top + c.y * scale, width: c.w * scale, height: c.h * scale, borderRadius: (c.r ?? 0) * scale } : { left: 0, top: 0, width, height };
  return (
    <View pointerEvents="none" style={[styles.window, window_]}>
      <Animated.View style={[{ position: 'absolute', left: -window_.left, top: -window_.top, width, height }, glide]}>
        <LayerShapes scene={scene} layer={layer} say={say} width={width} height={height} />
      </Animated.View>
    </View>
  );
}

/** Drawn once: a step moves the layer and never draws its shapes again, unless its words change. */
const LayerShapes = memo(function LayerShapes({ scene, layer, say, width, height }: { scene: Scene; layer: Layer; say: string | undefined; width: number; height: number }) {
  return (
    <Svg width={width} height={height} viewBox={`0 0 ${scene.w} ${scene.h}`} preserveAspectRatio="xMidYMid slice" style={styles.free}>
      {layer.shapes.map((s, i) => (
        <ShapeView key={i} shape={s} say={say} />
      ))}
    </Svg>
  );
});

/** The style that takes a layer to its place: on the web the browser's own transition, on a phone the native driver, so neither waits on our code. */
const useGlide = WEB ? useWebGlide : useNativeGlide;

/** A window that changed size puts everything in place at once: only a step glides. */
function useResized(scale: number): boolean {
  const size = useRef(scale);
  const resized = size.current !== scale;
  useEffect(() => {
    size.current = scale;
  }, [scale]);
  return resized;
}

function useWebGlide(x: number, y: number, show: number, scale: number, still: boolean) {
  const at = useResized(scale) || still;
  const curve = `cubic-bezier(${CURVE.join(',')})`;
  return {
    opacity: show,
    transform: [{ translateX: x }, { translateY: y }],
    transitionProperty: 'transform, opacity',
    transitionDuration: at ? '0ms' : `${MOVE_MS}ms, ${FADE_MS}ms`,
    transitionTimingFunction: curve,
  } as object;
}

function useNativeGlide(toX: number, toY: number, show: number, scale: number, still: boolean) {
  const x = useRef(new Animated.Value(toX)).current;
  const y = useRef(new Animated.Value(toY)).current;
  const shown = useRef(new Animated.Value(show)).current;
  const at = useResized(scale) || still;
  useEffect(() => {
    const to = (v: Animated.Value, toValue: number, duration: number) => Animated.timing(v, { toValue, duration: at ? 0 : duration, easing: Easing.bezier(...CURVE), useNativeDriver: true });
    const run = Animated.parallel([to(x, toX, MOVE_MS), to(y, toY, MOVE_MS), to(shown, show, FADE_MS)]);
    run.start();
    return () => run.stop();
    // `at` decides how this move is made; it is not a reason to move again.
  }, [toX, toY, show, x, y, shown]);
  return { opacity: shown, transform: [{ translateX: x }, { translateY: y }] };
}

const styles = StyleSheet.create({
  window: { position: 'absolute', overflow: 'hidden' },
  // What a layer draws past the drawing's edge may move into it.
  free: { overflow: 'visible' },
});
