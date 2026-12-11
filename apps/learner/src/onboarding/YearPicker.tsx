import { color, font, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/** "Year of residency 1 2 3" (board "Where you stand"); shown for residents only. */
export function YearPicker({ value, onChange }: { value: number | null; onChange: (y: number) => void }) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Year of residency">
      <Text style={styles.label}>Year of residency</Text>
      {[1, 2, 3].map((y) => {
        const on = value === y;
        return (
          <Pressable
            key={y}
            accessibilityRole="radio"
            accessibilityLabel={`Year ${y}`}
            accessibilityState={{ selected: on, checked: on }}
            onPress={() => onChange(y)}
            style={[styles.year, on ? styles.on : styles.off]}
          >
            <Text style={[styles.num, on && styles.numOn]}>{y}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.md },
  label: { flex: 1, fontFamily: font.ui, fontSize: type.label.size, color: color.textSecondary },
  year: { minWidth: touchTarget, minHeight: touchTarget, borderRadius: touchTarget / 2, alignItems: 'center', justifyContent: 'center' },
  on: { backgroundColor: color.teal },
  off: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.control },
  num: { fontFamily: font.ui, fontSize: type.body.size, color: color.ink },
  numOn: { fontFamily: font.uiSemibold, color: color.onAccent },
});
