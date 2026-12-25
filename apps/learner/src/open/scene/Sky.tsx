import { openNotes as c } from '@skillrx/tokens';
import { useReducedMotion } from '@skillrx/ui';
import { memo, useEffect, useId, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet } from 'react-native';
import Svg, { Defs, LinearGradient, RadialGradient, Rect, Stop } from 'react-native-svg';

interface Props {
  width: number;
  height: number;
  /** Down to here the colours run; below it the last one holds. */
  sky: number;
  glow: { x: number; y: number; r: number };
  /** 0: night, the first question. 1: the plan is made. */
  dawn: number;
}

const Wash = memo(function Wash({ colours, width, height, sky }: { colours: readonly string[]; width: number; height: number; sky: number }) {
  // Its own name: two scenes can be drawn at once (a list over Me), and the browser would paint both from the first.
  const name = useId().replace(/\W/g, '');
  return (
    <Svg width={width} height={height} style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id={name} x1="0" y1="0" x2="0" y2={sky} gradientUnits="userSpaceOnUse">
          <Stop offset="0" stopColor={colours[0]} />
          <Stop offset="0.6" stopColor={colours[1]} />
          <Stop offset="1" stopColor={colours[2]} />
        </LinearGradient>
      </Defs>
      <Rect width={width} height={height} fill={`url(#${name})`} />
    </Svg>
  );
});

/** The sky behind the pages: it lightens as her plan takes shape, never faster than she can follow. */
export function Sky({ width, height, sky, glow, dawn }: Props) {
  const still = useReducedMotion();
  const spot = useId().replace(/\W/g, '');
  const light = useRef(new Animated.Value(dawn)).current;
  useEffect(() => {
    const run = Animated.timing(light, { toValue: dawn, duration: still ? 0 : 900, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' });
    run.start();
    return () => run.stop();
  }, [dawn, still, light]);
  return (
    <>
      <Wash colours={c.night} width={width} height={height} sky={sky} />
      <Animated.View style={[StyleSheet.absoluteFill, { opacity: light }]}>
        <Wash colours={c.dawn} width={width} height={height} sky={sky} />
      </Animated.View>
      <Svg width={glow.r * 2} height={glow.r * 2} style={{ position: 'absolute', left: glow.x - glow.r, top: glow.y - glow.r }}>
        <Defs>
          <RadialGradient id={spot} cx="50%" cy="50%" r="50%">
            <Stop offset="0" stopColor={c.glow} stopOpacity={0.3} />
            <Stop offset="1" stopColor={c.glow} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect width={glow.r * 2} height={glow.r * 2} fill={`url(#${spot})`} />
      </Svg>
    </>
  );
}
