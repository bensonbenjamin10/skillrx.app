import { formatDayMonth, formatMonthYear, type PathPreview } from '@skillrx/contracts';
import { color, font, radius, space } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { minutesLabel } from './labels';

/**
 * What the chosen daily time buys, as the server computed it (board "Goal": Revision rounds · Path done by · First
 * mock; web board: "At 30 min a day · 2 revision rounds"). `dim` while a new answer is being saved.
 */
export function PreviewStrip({ preview, minutes, wide, dim }: { preview: PathPreview; minutes: number; wide?: boolean; dim?: boolean }) {
  const cells = wide
    ? [
        [`At ${minutesLabel(minutes)} a day`, `${preview.rounds} revision round${preview.rounds === 1 ? '' : 's'}`],
        ['Path done by', formatMonthYear(preview.pathDoneBy)],
        ['First mock', formatDayMonth(preview.firstMock)],
      ]
    : [
        ['Revision rounds', String(preview.rounds)],
        ['Path done by', formatMonthYear(preview.pathDoneBy)],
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
  label: { fontFamily: font.ui, fontSize: 12, color: color.muted },
  labelWide: { fontSize: 13 },
  value: { fontFamily: font.uiSemibold, fontSize: 16, color: color.ink },
  valueWide: { fontSize: 15 },
});
