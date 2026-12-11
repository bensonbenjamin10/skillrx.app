import type { DailyMinutes } from '@skillrx/contracts';
import { space } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { minutesLabel } from './labels';

interface Props {
  options: readonly DailyMinutes[];
  value: DailyMinutes | null;
  onChange: (m: DailyMinutes) => void;
}

/** The daily-time chips: 15 min · 30 min · 45 min · 60 min (board "Goal"), four equal shared chips at every size. */
export function MinuteChips({ options, value, onChange }: Props) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Daily time">
      {options.map((m) => (
        <Button
          key={m}
          variant="chip"
          accessibilityRole="radio"
          selected={value === m}
          label={minutesLabel(m)}
          onPress={() => onChange(m)}
          style={styles.equal}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm },
  equal: { flex: 1 },
});
