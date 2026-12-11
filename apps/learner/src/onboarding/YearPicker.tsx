import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';

/**
 * "Year of residency" (board "Where you stand"); shown for residents only. The same equal-width chips as the daily
 * time, so every choice among a few in onboarding looks and sizes alike.
 */
export function YearPicker({ value, onChange }: { value: number | null; onChange: (y: number) => void }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>Year of residency</Text>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Year of residency">
        {[1, 2, 3].map((y) => (
          <Button
            key={y}
            variant="chip"
            accessibilityRole="radio"
            accessibilityLabel={`Year ${y}`}
            selected={value === y}
            label={`Year ${y}`}
            onPress={() => onChange(y)}
            style={styles.equal}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: space.lg, gap: space.sm },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.textSecondary },
  row: { flexDirection: 'row', gap: space.sm },
  equal: { flex: 1 },
});
