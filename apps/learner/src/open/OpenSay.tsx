import { color, font, openNotes, space, type } from '@skillrx/tokens';
import { useOpenLayout, useReducedMotion } from '@skillrx/ui';
import { useEffect, useRef } from 'react';
import { Animated, Easing, Platform, StyleSheet, Text } from 'react-native';
import { Emphasised } from '../start/Emphasised';

export interface Say {
  line: string;
  /** What it starts with, set in bold; left out, the minutes, counts and full dates of a server's sentence are. */
  strong?: string;
  /** The plan would finish after the exam, or the code was wrong: amber. */
  warn?: boolean;
  /** Said of her last answer, while the new one's is on its way: quieter. */
  quiet?: boolean;
}

/** What Rx says over the notes: one line for the step, said again (a small swell) whenever it changes. */
export function OpenSay({ line, strong, warn, quiet }: Say) {
  const { sayWidth, roomy } = useOpenLayout();
  const still = useReducedMotion();
  const swell = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (still) return;
    swell.setValue(0.94);
    const run = Animated.timing(swell, { toValue: 1, duration: 320, easing: Easing.out(Easing.back(3)), useNativeDriver: Platform.OS !== 'web' });
    run.start();
    return () => {
      run.stop();
      swell.setValue(1);
    };
  }, [line, still, swell]);
  const text = [styles.text, roomy && styles.textRoomy, warn && styles.warnText, quiet && styles.quiet];
  return (
    <Animated.View accessibilityLiveRegion="polite" style={[styles.box, roomy && styles.roomy, warn && styles.warn, { maxWidth: sayWidth, transform: [{ scale: swell }] }]}>
      {strong ? (
        <Text style={text}><Text style={styles.strong}>{strong}</Text>{line.slice(strong.length)}</Text>
      ) : (
        <Emphasised line={line} style={text} />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: {
    alignSelf: 'flex-start', paddingVertical: space.sm, paddingHorizontal: 14, borderRadius: 16, borderTopLeftRadius: 6,
    backgroundColor: color.surface, boxShadow: `0px 6px 18px ${openNotes.shadow}`, transformOrigin: 'left top',
  },
  roomy: { paddingVertical: space.md, paddingHorizontal: space.lg, borderRadius: 18, borderTopLeftRadius: 6 },
  warn: { backgroundColor: openNotes.lateTint, boxShadow: `inset 0px 0px 0px 1.5px ${openNotes.roadLate}, 0px 6px 18px ${openNotes.shadow}` },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  textRoomy: { fontSize: type.lead.size, lineHeight: type.lead.line },
  quiet: { opacity: 0.4 },
  strong: { fontFamily: font.uiSemibold },
  warnText: { color: openNotes.late },
});
