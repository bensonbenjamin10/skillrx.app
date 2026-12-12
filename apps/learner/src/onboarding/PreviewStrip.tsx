import { formatDayMonth, type PathPreview } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { doneByLabel, roundsAt } from './labels';

/**
 * What the chosen daily time buys, as the server computed it (board "Goal": Revision rounds · Path done by · First
 * mock), the same at every size. `dim` while a new answer is being saved: the rounds still
 * follow the minutes shown (the server sends rounds for every daily time); the done-by date waits for the save.
 */
export function PreviewStrip({ preview, minutes, dim }: { preview: PathPreview; minutes: number; dim?: boolean }) {
  const rounds = roundsAt(preview, minutes);
  const doneBy = doneByLabel(preview, rounds);
  const cells = [
    ['Revision rounds', String(rounds)],
    ['Path done by', doneBy],
    ['First mock', formatDayMonth(preview.firstMock)],
  ];
  return (
    <View style={[styles.strip, dim && styles.dim]} accessibilityLabel="Your path at this daily time" accessibilityLiveRegion="polite">
      {cells.map(([label, value]) => (
        <View key={label} style={styles.cell}>
          <Text style={styles.label}>{label}</Text>
          <Text style={styles.value}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', gap: space.sm, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.lg, paddingVertical: space.md, paddingHorizontal: 14 },
  dim: { opacity: 0.55 },
  cell: { flex: 1, gap: 2 },
  label: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
  value: { fontFamily: font.uiSemibold, fontSize: type.body.size, color: color.ink },
});
