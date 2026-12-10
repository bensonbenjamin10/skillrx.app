import type { TopicSummary } from '@skillrx/contracts';
import { color, font, space } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

/** What the doctor did in the note, counted by the server (board "First win"). Cards join when R1-07 makes them. */
export function WinStats({ summary }: { summary: TopicSummary }) {
  const tiles = [
    { value: String(summary.blocksRead), label: 'blocks in this topic' },
    summary.checksAnswered
      ? { value: `${summary.checksRight}/${summary.checksAnswered}`, label: summary.checksRight === 1 && summary.checksAnswered === 1 ? 'check right' : 'checks right' }
      : { value: String(summary.checks), label: 'checks inside' },
  ];
  return (
    <View style={styles.row}>
      {tiles.map((t) => (
        <View key={t.label} style={styles.tile} accessibilityLabel={`${t.value} ${t.label}`}>
          <Text style={styles.value}>{t.value}</Text>
          <Text style={styles.label}>{t.label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, marginTop: space.xl },
  tile: { flex: 1, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: 14, padding: space.md, gap: 2 },
  value: { fontFamily: font.headingBold, fontSize: 24, color: color.ink },
  label: { fontFamily: font.ui, fontSize: 13, color: color.muted },
});
