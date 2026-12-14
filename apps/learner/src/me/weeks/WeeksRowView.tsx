import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { changeLabel, clearLabel, rowSpoken, type WeeksRow } from './edit';

/**
 * One row of Your weeks (boards PlanMePhone, PlanMeFirstPhone, PlanMeCutPhone): the small line over the value, and a
 * cut day's third line ("30 min for now.") in the text column, so a screen reader hears all three before Clear. Clear
 * and Change sit at the row's top whatever its height; the row grows with its words (D-67 rules 1 and 2).
 */
export function WeeksRowView({ row, onChange, onClear, disabled }: { row: WeeksRow; onChange: () => void; onClear: () => void; disabled: boolean }) {
  const small = row.kind === 'first' ? row.line : row.label;
  const value = row.kind === 'first' ? row.label : row.value;
  const note = row.kind === 'days' ? row.note : null;
  return (
    <View style={styles.row}>
      <View style={styles.text} accessible accessibilityLabel={rowSpoken(row)}>
        <Text style={styles.small}>{small}</Text>
        <Text style={styles.value}>{value}</Text>
        {note ? <Text style={styles.small}>{note}</Text> : null}
      </View>
      <View style={styles.actions}>
        <Button variant="link" label="Change" accessibilityLabel={changeLabel(row)} onPress={onChange} disabled={disabled} />
        <Button variant="link" label="Clear" accessibilityLabel={clearLabel(row)} colors={{ text: color.textSecondary }} onPress={onClear} disabled={disabled} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.xs, minHeight: 64, paddingVertical: space.md },
  text: { flex: 1, gap: 2 },
  // At the row's top on every row, however many lines it has (D-67 rule 1): the links' words beside the small line.
  actions: { flexDirection: 'row', marginTop: -space.sm, marginRight: -space.sm },
  small: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  value: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
});
