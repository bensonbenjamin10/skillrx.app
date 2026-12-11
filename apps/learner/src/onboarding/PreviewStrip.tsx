import { formatDayMonth, type PathPreview } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { doneByLabel, minutesLabel, roundsAt } from './labels';

/**
 * What the chosen daily time buys, as the server computed it (board "Goal": Revision rounds · Path done by · First
 * mock; web board: "At 30 min a day · 2 revision rounds"). `dim` while a new answer is being saved: the rounds still
 * follow the minutes shown (the server sends rounds for every daily time); the done-by date waits for the save.
 */
export function PreviewStrip({ preview, minutes, wide, dim }: { preview: PathPreview; minutes: number; wide?: boolean; dim?: boolean }) {
  const rounds = roundsAt(preview, minutes);
  const doneBy = doneByLabel(preview, rounds);
  const cells = wide
    ? [
        [`At ${minutesLabel(minutes)} a day`, `${rounds} revision round${rounds === 1 ? '' : 's'}`],
        ['Path done by', doneBy],
        ['First mock', formatDayMonth(preview.firstMock)],
      ]
    : [
        ['Revision rounds', String(rounds)],
        ['Path done by', doneBy],
        ['First mock', formatDayMonth(preview.firstMock)],
      ];
  return (
    <View style={[styles.strip, wide && styles.wide, dim && styles.dim]} accessibilityLabel="Your path at this daily time" accessibilityLiveRegion="polite">
      {cells.map(([label, value]) => (
        <View key={label} style={wide ? styles.cellWide : styles.cell}>
          <Text style={[styles.label, wide && styles.labelWide]}>{label}</Text>
          <Text style={[styles.value, wide && styles.valueWide]}>{value}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', gap: space.sm, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.lg, paddingVertical: space.md, paddingHorizontal: 14 },
  wide: { gap: space.xxl, paddingVertical: 14, paddingHorizontal: space.lg, alignSelf: 'flex-start' },
  dim: { opacity: 0.55 },
  cell: { flex: 1, gap: 2 },
  cellWide: { gap: 2 },
  label: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
  labelWide: { fontSize: type.caption.size },
  value: { fontFamily: font.uiSemibold, fontSize: type.body.size, color: color.ink },
  valueWide: { fontSize: type.label.size },
});
