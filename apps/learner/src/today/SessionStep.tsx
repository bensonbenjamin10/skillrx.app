import { color, font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

/**
 * One step of today's session on the ink card: its number on the rail (a tick once done), a title and a line under it.
 * `now` is the step the Start button begins.
 */
export function SessionStep({ n, title, line, now, done = false, last, large }: { n: number | null; title: string; line: string; now: boolean; done?: boolean; last: boolean; large: boolean }) {
  // A session of one step is not numbered (round 2, A41).
  return (
    <View style={[styles.step, large && styles.stepLarge]} accessibilityLabel={`${n ? `Step ${n}: ` : ''}${title}. ${line}${done ? '. Done.' : ''}`}>
      {last ? null : <View style={[styles.rail, large && styles.railLarge]} />}
      {/* A lone step has no number, so no marker either: an empty teal circle meant nothing (A3-14). */}
      {n === null && !done ? null : (
        <View style={[styles.dot, large && styles.dotLarge, done ? styles.dotDone : now ? styles.dotNow : styles.dotNext]}>
          <Text style={[styles.n, now ? styles.nNow : !done && styles.nNext, done && styles.nDone]}>{done ? '✓' : n}</Text>
        </View>
      )}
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
  dotNow: { backgroundColor: color.sessionMark },
  dotNext: { borderWidth: 1.5, borderColor: color.asideLine },
  dotDone: { backgroundColor: color.sessionChip, borderWidth: 1.5, borderColor: color.asideText },
  n: { fontFamily: font.uiSemibold, fontSize: type.caption.size, color: color.onAccent },
  nNext: { color: color.asideText },
  nNow: { color: color.ink },
  nDone: { color: color.asideText },
  text: { flex: 1, gap: 1, paddingTop: 3 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, color: color.onAccent },
  titleLarge: { fontSize: type.lead.size },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.asideText },
  lineLarge: { fontSize: type.label.size, lineHeight: type.label.line },
});
