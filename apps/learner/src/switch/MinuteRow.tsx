import type { DailyMinutes } from '@skillrx/contracts';
import { space } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';

/** Time on a usual day, one line of four. */
export function MinuteRow({ options, value, onChange }: { options: readonly DailyMinutes[]; value: DailyMinutes | null; onChange: (m: DailyMinutes) => void }) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Time on a usual day">
      {options.map((m) => (
        <Button key={m} variant="chip" accessibilityRole="radio" selected={value === m} label={`${m} min`} onPress={() => onChange(m)} style={styles.chip} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm },
  chip: { flex: 1, paddingHorizontal: space.xs },
});
