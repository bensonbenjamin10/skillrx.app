import type { DailyMinutes } from '@skillrx/contracts';
import { space } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { minutesLabel } from './labels';

interface Props {
  options: readonly DailyMinutes[];
  value: DailyMinutes | null;
  onChange: (m: DailyMinutes) => void;
  /** Web: chips sized to their label, in a row under Rx's question. Phone and tablet: four equal chips. */
  compact?: boolean;
}

/** The daily-time chips: 15 min · 30 min · 45 min · 1 hr (board "Goal"), the shared chip. */
export function MinuteChips({ options, value, onChange, compact }: Props) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Daily time">
      {options.map((m) => (
        <Button
          key={m}
          variant="chip"
          accessibilityRole="radio"
          selected={value === m}
          label={minutesLabel(m, compact)}
          onPress={() => onChange(m)}
          style={compact ? undefined : styles.equal}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  equal: { flex: 1 },
});
