import { addMonths, formatMonthYear } from '@skillrx/contracts';
import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';

interface Props {
  value: string;
  /** The earliest month that may be chosen (the server refuses a date that is not in the future). */
  min: string;
  /** The latest date that may be chosen: today + MAX_EXAM_YEARS_AHEAD, the bound the server enforces. */
  max: string;
  onChange: (iso: string) => void;
}

/**
 * Moves the exam date a month at a time ("Change it if yours differs"). Exam calendars are known by month, so the
 * date is the month's 15th, as the server's usual dates are.
 */
export function DateStepper({ value, min, max, onChange }: Props) {
  const prev = addMonths(value, -1, 15);
  const next = addMonths(value, 1, 15);
  const canPrev = prev > min;
  const canNext = next <= max;
  return (
    <View style={styles.row}>
      <Text style={styles.label}>Exam date</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Earlier: ${formatMonthYear(prev)}`}
        disabled={!canPrev}
        onPress={() => onChange(prev)}
        style={[styles.step, !canPrev && styles.off]}
      >
        <Text style={styles.arrow}>‹</Text>
      </Pressable>
      <Text style={styles.value} accessibilityLiveRegion="polite">{formatMonthYear(value)}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Later: ${formatMonthYear(next)}`}
        disabled={!canNext}
        onPress={() => onChange(next)}
        style={[styles.step, !canNext && styles.off]}
      >
        <Text style={styles.arrow}>›</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.lg, paddingVertical: space.xs, paddingHorizontal: 14 },
  label: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, color: color.muted },
  step: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  off: { opacity: 0.3 },
  arrow: { fontFamily: font.uiSemibold, fontSize: type.title.size, color: color.tealText },
  value: { minWidth: 88, textAlign: 'center', fontFamily: font.uiSemibold, fontSize: type.label.size, color: color.ink },
});
