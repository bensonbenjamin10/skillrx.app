import type { RxReading } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

/**
 * Rx reading (board Rx2ReadingPhone): "Reading your note…" and the sections it reads, ticked off one after another
 * (`done` of them so far). The ticks, not motion, carry the state where the doctor asked for less motion. `notes`: asked
 * of all her notes (from Search): "Reading your notes…", and each section with its note's name (board AskSearchStates).
 */
export function RxReadingList({ reading, done, notes = false }: { reading: readonly RxReading[]; done: number; notes?: boolean }) {
  const t = useReaderTheme();
  return (
    <View style={styles.wrap}>
      <Text style={[styles.title, { color: t.ink }]}>{notes ? 'Reading your notes…' : 'Reading your note…'}</Text>
      {reading.map((r, i) => {
        const on = i < done;
        return (
          <View key={i} style={styles.row}>
            <View style={[styles.dot, { borderColor: on ? t.teal : t.control, backgroundColor: on ? t.teal : t.surface }]}>
              {on ? <Text style={[styles.tick, { color: t.onAccent }]}>✓</Text> : null}
            </View>
            <Text style={[styles.text, { color: on ? t.ink : t.muted }]}>
              <Text style={styles.section}>{r.section}</Text>
              {` · ${notes ? r.topic.title : r.what}`}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  title: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: 22 },
  row: { minHeight: 32, flexDirection: 'row', alignItems: 'center', gap: 10 },
  dot: { width: 22, height: 22, borderRadius: 11, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  tick: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: 14 },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: 19 },
  section: { fontFamily: font.uiSemibold },
});
