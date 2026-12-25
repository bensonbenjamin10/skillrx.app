import { color, font, numerals, openNotes, type } from '@skillrx/tokens';
import { useReducedMotion } from '@skillrx/ui';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text, View } from 'react-native';
import type { RoadStop } from './roadView';

const MOVE_MS = 500;
const PAGE = 36;

/** A finish on the road: a small page with its day beside it. The plan's page is edged in ink and slides to its new day. */
export function RoadPage({ stop, words, lit, top }: { stop: RoadStop; words: string; lit?: boolean; top: number }) {
  const still = useReducedMotion();
  const x = useRef(new Animated.Value(stop.x)).current;
  useEffect(() => {
    const run = Animated.timing(x, { toValue: stop.x, duration: still ? 0 : MOVE_MS, easing: Easing.bezier(0.3, 1.2, 0.4, 1), useNativeDriver: Platform.OS !== 'web' });
    run.start();
    return () => run.stop();
  }, [x, stop.x, still]);
  return (
    <Animated.View style={[styles.stop, { top, transform: [{ translateX: x }] }]}>
      <View style={[styles.page, lit && styles.pageLit]}>
        {[0, 1, 2, 3].map((n) => <View key={n} style={[styles.line, lit && n === 0 && styles.lineLit]} />)}
      </View>
      <View style={[styles.words, stop.left ? styles.wordsLeft : styles.wordsRight]}>
        {/* On the paper's own colour, so the exam's line never runs through the words. */}
        <View style={styles.label}>
          <Text style={[styles.small, stop.left && styles.end]} numberOfLines={1}>{words}</Text>
          <Text style={[styles.day, stop.left && styles.end]} numberOfLines={1}>{stop.day}</Text>
        </View>
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  // The stop is as wide as nothing: the page is centred on its day, its words hang to one side.
  stop: { position: 'absolute', left: 0, width: 0, height: 48 },
  page: { position: 'absolute', left: -PAGE / 2, width: PAGE, height: 48, borderRadius: 5, borderWidth: 1.5, borderColor: openNotes.sand, backgroundColor: color.surface, paddingHorizontal: 5, paddingTop: 8, gap: 4 },
  pageLit: { borderWidth: 2, borderColor: color.ink },
  line: { height: 3, borderRadius: 2, backgroundColor: openNotes.sand },
  lineLit: { backgroundColor: openNotes.badge },
  words: { position: 'absolute', top: 4, width: 140 },
  wordsLeft: { right: PAGE / 2 + 4, alignItems: 'flex-end' },
  wordsRight: { left: PAGE / 2 + 4, alignItems: 'flex-start' },
  label: { paddingHorizontal: 4, borderRadius: 4, backgroundColor: openNotes.night[1] },
  end: { textAlign: 'right' },
  small: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.textSecondary },
  day: { fontFamily: font.headingBold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink, ...numerals },
});
