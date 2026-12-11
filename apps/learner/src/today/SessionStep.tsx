import { color, font } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

/**
 * One step of today's session on the ink card: its number on the rail (a tick once done), a title and a line under it.
 * `now` is the step the Start button begins.
 */
export function SessionStep({ n, title, line, now, done = false, last, large }: { n: number; title: string; line: string; now: boolean; done?: boolean; last: boolean; large: boolean }) {
  return (
    <View style={[styles.step, large && styles.stepLarge]} accessibilityLabel={`Step ${n}: ${title}. ${line}${done ? '. Done.' : ''}`}>
      {last ? null : <View style={[styles.rail, large && styles.railLarge]} />}
      <View style={[styles.dot, large && styles.dotLarge, done ? styles.dotDone : now ? styles.dotNow : styles.dotNext]}>
        <Text style={[styles.n, !now && !done && styles.nNext, done && styles.nDone]}>{done ? '✓' : n}</Text>
      </View>
      <View style={styles.text}>
        <Text style={[styles.title, large && styles.titleLarge]}>{title}</Text>
        <Text style={[styles.line, large && styles.lineLarge]}>{line}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  step: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 7 },
  stepLarge: { gap: 14, paddingVertical: 9 },
  rail: { position: 'absolute', left: 13, top: 34, bottom: -6, width: 1.5, backgroundColor: color.sessionLine },
  railLarge: { left: 15, top: 38, bottom: -8 },
  dot: { width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  dotLarge: { width: 32, height: 32, borderRadius: 16 },
  dotNow: { backgroundColor: color.teal },
  dotNext: { borderWidth: 1.5, borderColor: color.asideLine },
  dotDone: { backgroundColor: color.sessionChip, borderWidth: 1.5, borderColor: color.asideActive },
  n: { fontFamily: font.uiSemibold, fontSize: 13, color: color.onAccent },
  nNext: { color: color.asideText },
  nDone: { color: color.asideActive },
  text: { flex: 1, gap: 1, paddingTop: 3 },
  title: { fontFamily: font.uiSemibold, fontSize: 16, color: color.onAccent },
  titleLarge: { fontSize: 18 },
  line: { fontFamily: font.ui, fontSize: 13, lineHeight: 18, color: color.asideText },
  lineLarge: { fontSize: 14, lineHeight: 20 },
});
