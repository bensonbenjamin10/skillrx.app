import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { PencilIcon } from './PencilIcon';

export interface GoalRow {
  key: string;
  label: string;
  value: string;
  /** Opens this answer's choices. Absent: the answer is set by Rx. */
  onChange?: () => void;
  open?: boolean;
}

/**
 * "Your goal": Specialty · Exam · Textbook, each with a pencil to change it (board "Goal"). The 20-point pencil and
 * "set by Rx" end on the same right edge, the row's padding.
 */
export function GoalRows({ rows }: { rows: GoalRow[] }) {
  return (
    <View style={styles.card}>
      {rows.map((r, i) => (
        <View key={r.key} style={[styles.row, i < rows.length - 1 && styles.divider]}>
          <Text style={styles.label}>{r.label}</Text>
          <Text style={styles.value}>{r.value}</Text>
          {r.onChange ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Change ${r.label.toLowerCase()}`}
              accessibilityState={{ expanded: !!r.open }}
              onPress={r.onChange}
              style={styles.edit}
            >
              {r.open ? <Text style={styles.done}>✓</Text> : <PencilIcon tint={color.teal} />}
            </Pressable>
          ) : (
            <Text style={styles.byRx}>set by Rx</Text>
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.lg, overflow: 'hidden' },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, paddingHorizontal: 14 },
  divider: { borderBottomWidth: 1, borderBottomColor: color.border },
  label: { width: 88, fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  value: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.ink },
  // A full touch target whose icon sits at its right edge, so the pencil lines up with "set by Rx" above or below it.
  edit: { width: touchTarget, height: touchTarget, alignItems: 'flex-end', justifyContent: 'center' },
  done: { width: 20, textAlign: 'center', fontFamily: font.uiSemibold, fontSize: type.lead.size, color: color.teal },
  byRx: { fontFamily: font.ui, fontSize: type.small.size, color: color.muted },
});
