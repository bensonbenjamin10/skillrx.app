import type { Step } from '@skillrx/contracts';
import { font, readerTheme, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { longestStep } from '../drawing/stand';

const t = readerTheme.paper;

/**
 * A step's title and line. The place of the longest step is held from the start, so nothing under it moves while the
 * steps play, and a screen reader hears each step as it comes.
 */
export function StepWords({ steps, step, ink = t.ink, line = t.secondary }: { steps: readonly Step[]; step: number; ink?: string; line?: string }) {
  const words = (s: Step, hidden: boolean) => (
    <View {...(hidden ? { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' as const } : { accessibilityLiveRegion: 'polite' as const })} style={hidden ? styles.hold : styles.over}>
      <Text style={[styles.title, { color: ink }]}>{s.title}</Text>
      <Text style={[styles.line, { color: line }]}>{s.line}</Text>
    </View>
  );
  return (
    <View style={styles.box}>
      {words(longestStep(steps), true)}
      {words(steps[step] ?? steps[0]!, false)}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { minHeight: 68 },
  hold: { opacity: 0 },
  over: { position: 'absolute', left: 0, right: 0, top: 0 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 22 },
  line: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, marginTop: 2 },
});
