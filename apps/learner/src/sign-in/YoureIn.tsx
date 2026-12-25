import { color, font, openNotes, space, type } from '@skillrx/tokens';
import { useReducedMotion } from '@skillrx/ui';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/** The code was right: a tick and what is opening, for the moment her plan or her step takes to load. */
export function YoureIn({ title, line }: { title: string; line: string }) {
  const still = useReducedMotion();
  const pop = useRef(new Animated.Value(still ? 1 : 0)).current;
  useEffect(() => {
    const run = Animated.timing(pop, { toValue: 1, duration: still ? 0 : 420, easing: Easing.out(Easing.back(1.9)), useNativeDriver: Platform.OS !== 'web' });
    run.start();
    return () => run.stop();
  }, [still, pop]);
  return (
    <View style={styles.box} accessibilityLiveRegion="polite">
      <Animated.View style={[styles.tick, { transform: [{ scale: pop }] }]}>
        <Svg width={40} height={40} viewBox="0 0 24 24" fill="none" aria-hidden>
          <Path d="M5 12.5l4.5 4.5L19 7.5" stroke={color.ink} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        </Svg>
      </Animated.View>
      <Text accessibilityRole="header" aria-level={1} style={styles.title}>{title}</Text>
      <Text style={styles.line}>{line}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', paddingVertical: space.xl, gap: space.xs },
  tick: { width: 84, height: 84, borderRadius: 42, marginBottom: space.md, alignItems: 'center', justifyContent: 'center', backgroundColor: openNotes.tileDeep },
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink, textAlign: 'center' },
  line: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: color.textSecondary, textAlign: 'center' },
});
