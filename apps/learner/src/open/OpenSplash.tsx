import { useOpenLayout, useReducedMotion } from '@skillrx/ui';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { OPEN_MARK, OpenMark } from './OpenMark';
import { setArrived, setLanded, useMood } from './scene/moods';

const NATIVE = Platform.OS !== 'web';
const BIG = 104;
/** The mark is seen for this long at least; then it goes as soon as there is something to show. */
const HOLD_MS = 620;
const FLY_MS = 460;

/**
 * The first second (ADR-0042): the mark beats on the scene's paper while the app finds out who is here, then flies to
 * its place at the top as the notes rise and the first question arrives. It waits for nothing but the answer itself,
 * and with reduced motion it simply gives way.
 */
export function OpenSplash() {
  const { width, height, headTop, headLeft } = useOpenLayout();
  const insets = useSafeAreaInsets();
  const { panel, landed: gone } = useMood();
  const still = useReducedMotion();
  const [seen, setSeen] = useState(false);
  const fly = useRef(new Animated.Value(0)).current;
  const beat = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const t = setTimeout(() => setSeen(true), HOLD_MS);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (gone || still) return;
    const ease = Easing.inOut(Easing.quad);
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(beat, { toValue: 1, duration: 260, easing: ease, useNativeDriver: NATIVE }),
        Animated.timing(beat, { toValue: 0, duration: 340, easing: ease, useNativeDriver: NATIVE }),
        Animated.delay(300),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [gone, still, beat]);
  useEffect(() => {
    if (gone || !panel || !(seen || still)) return;
    setArrived();
    const run = Animated.timing(fly, { toValue: 1, duration: still ? 0 : FLY_MS, easing: Easing.bezier(0.5, 0, 0.2, 1), useNativeDriver: NATIVE });
    run.start(({ finished }) => {
      if (finished) setLanded();
    });
    return () => run.stop();
  }, [gone, panel, seen, still, fly]);

  if (gone) return null;
  const small = OPEN_MARK / BIG;
  const to = { x: insets.left + headLeft + OPEN_MARK / 2 - width / 2, y: insets.top + headTop + OPEN_MARK / 2 - height / 2 };
  const move = (v: number) => fly.interpolate({ inputRange: [0, 1], outputRange: [0, v] });
  return (
    <View pointerEvents="none" style={styles.box} accessible accessibilityRole="progressbar" accessibilityLabel="SkillRx is opening">
      <Animated.View style={{ transform: [{ translateX: move(to.x) }, { translateY: move(to.y) }, { scale: fly.interpolate({ inputRange: [0, 1], outputRange: [1, small] }) }] }}>
        <Animated.View style={{ transform: [{ scale: beat.interpolate({ inputRange: [0, 1], outputRange: [1, 1.09] }) }] }}>
          <OpenMark size={BIG} />
        </Animated.View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({ box: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, alignItems: 'center', justifyContent: 'center' } });
