import type { DailyMinutes } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { minutesLabel } from './labels';

interface Props {
  options: readonly DailyMinutes[];
  value: DailyMinutes | null;
  onChange: (m: DailyMinutes) => void;
  /** Web: chips sized to their label, in a row under Rx's question. Phone and tablet: four equal chips. */
  compact?: boolean;
}

/** The daily-time chips: 15 min · 30 min · 45 min · 1 hr (board "Goal"). */
export function MinuteChips({ options, value, onChange, compact }: Props) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Daily time">
      {options.map((m) => {
        const on = value === m;
        return (
          <Pressable
            key={m}
            accessibilityRole="radio"
            accessibilityState={{ selected: on, checked: on }}
            onPress={() => onChange(m)}
            style={[styles.chip, compact ? styles.compact : styles.equal, on ? styles.on : styles.off]}
          >
            <Text style={[styles.label, on && styles.labelOn]}>{minutesLabel(m, compact)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm, flexWrap: 'wrap' },
  chip: { minHeight: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  equal: { flex: 1 },
  compact: { paddingHorizontal: space.xl },
  off: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.control },
  on: { backgroundColor: color.tealTint, borderWidth: 2, borderColor: color.teal },
  label: { fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  labelOn: { fontFamily: font.uiSemibold, color: color.tealText },
});
