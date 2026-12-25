import { color, font, level, radius, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';

export interface AnswerRow {
  key: string;
  label: string;
  value: string;
  open: boolean;
  onChange: () => void;
}

/** Specialty, year and exam date, each with "Change" (board OP2); the open one's choices show under the rows. */
export function AnswerRows({ rows }: { rows: AnswerRow[] }) {
  return (
    <View style={styles.card}>
      {rows.map((r, i) => (
        <View key={r.key} style={[styles.row, i < rows.length - 1 && styles.divider]}>
          <View style={styles.text}>
            <Text style={styles.label}>{r.label}</Text>
            <Text style={styles.value}>{r.value}</Text>
          </View>
          <Button variant="link" size="md" label={r.open ? 'Done' : 'Change'} expanded={r.open} accessibilityLabel={`${r.open ? 'Done changing' : 'Change'} ${r.label.toLowerCase()}`} onPress={r.onChange} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderRadius: radius.lg, borderWidth: 1, borderColor: color.line, ...level.card },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: space.md, paddingLeft: space.lg, paddingRight: space.sm },
  divider: { borderBottomWidth: 1, borderBottomColor: color.line },
  text: { flex: 1, gap: 2 },
  label: { fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  value: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
});
