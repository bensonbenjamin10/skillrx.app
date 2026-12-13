import { color, font } from '@skillrx/tokens';
import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';

export interface RxMarkProps {
  /** 24: inline beside a line Rx says. 28: beside Rx's answer in a conversation. 32: the brand mark and Ask Rx's header. */
  size?: 24 | 28 | 32;
  /** Keep the space but draw nothing (a follow-up bubble keeps its indent). */
  hidden?: boolean;
  /**
   * `reading`: an arc turns round the mark once every 1.2 s while Rx reads (board Rx2Presence); still where the doctor
   * asked for less motion. The words beside the mark always say the state too.
   */
  state?: 'idle' | 'reading';
  /** The mark's colours where it is not on the app's own surfaces (the reader's themes). */
  tint?: string;
  onTint?: string;
}

/** The letters: 0.42 of the circle's width, never under 10. */
const LETTERS = { 24: 10, 28: 12, 32: 13 } as const;
const RING = 5;
const TURN_MS = 1200;

/**
 * The Rx mark (Decision Log D-58): a flat teal circle with a white "Rx", one drawing in three sizes, everywhere Rx
 * appears. Decorative: the words beside it say who speaks.
 */
export function RxMark({ size = 24, hidden, state = 'idle', tint = color.teal, onTint = color.onAccent }: RxMarkProps) {
  const letters = LETTERS[size];
  const reading = state === 'reading' && !hidden;
  const turn = useRef(new Animated.Value(0)).current;
  const [still, setStill] = useState(false);
  useEffect(() => {
    let live = true;
    void AccessibilityInfo.isReduceMotionEnabled().then((on) => live && setStill(on));
    return () => {
      live = false;
    };
  }, []);
  useEffect(() => {
    if (!reading || still) return;
    const loop = Animated.loop(Animated.timing(turn, { toValue: 1, duration: TURN_MS, easing: Easing.linear, useNativeDriver: Platform.OS !== 'web' }));
    loop.start();
    return () => {
      loop.stop();
      turn.setValue(0);
    };
  }, [reading, still, turn]);
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }}>
      {reading ? (
        <Animated.View
          style={[
            styles.ring,
            { borderRadius: size / 2 + RING, borderColor: tint, transform: [{ rotate: turn.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] },
          ]}
        />
      ) : null}
      <View style={[styles.mark, { width: size, height: size, borderRadius: size / 2, backgroundColor: hidden ? 'transparent' : tint }]}>
        {hidden ? null : <Text style={[styles.text, { fontSize: letters, letterSpacing: -0.02 * letters, color: onTint }]}>Rx</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: { alignItems: 'center', justifyContent: 'center' },
  // An arc of a circle round the mark: two of the ring's four sides are drawn, so its turning shows.
  ring: { position: 'absolute', top: -RING, right: -RING, bottom: -RING, left: -RING, borderWidth: 2, borderLeftColor: 'transparent', borderBottomColor: 'transparent', opacity: 0.9 },
  text: { fontFamily: font.headingBold },
});
