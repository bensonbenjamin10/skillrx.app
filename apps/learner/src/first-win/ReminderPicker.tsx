import { color, font, space, touchTarget, type } from '@skillrx/tokens';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { QUICK_TIMES, shiftTime, timeLabel } from './reminder';

/**
 * "When should I remind you?" (board "First win"): three quick times and Other…, which opens a stepper (15-minute
 * steps, an hour at a time with the outer buttons) for any time of day.
 */
export function ReminderPicker({ time, onTime }: { time: string; onTime: (t: string) => void }) {
  const quick = (QUICK_TIMES as readonly string[]).includes(time);
  const [other, setOther] = useState(!quick);
  const chip = (label: string, selected: boolean, onPress: () => void) => (
    <Pressable key={label} accessibilityRole="radio" accessibilityState={{ selected }} onPress={onPress} style={[styles.chip, selected && styles.chipOn]}>
      <Text style={[styles.chipText, selected && styles.chipTextOn]}>{label}</Text>
    </Pressable>
  );
  return (
    <View>
      <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Reminder time">
        {QUICK_TIMES.map((t) => chip(timeLabel(t), !other && time === t, () => { setOther(false); onTime(t); }))}
        {chip(other ? timeLabel(time) : 'Other…', other, () => setOther(true))}
      </View>
      {other ? (
        <View style={styles.stepper}>
          {[['−1 h', -60], ['−15', -15]].map(([l, d]) => (
            <Pressable key={l} accessibilityRole="button" accessibilityLabel={`${l} minutes earlier`} onPress={() => onTime(shiftTime(time, d as number))} style={styles.step}>
              <Text style={styles.stepText}>{l}</Text>
            </Pressable>
          ))}
          <Text style={styles.value} accessibilityLiveRegion="polite">{timeLabel(time)}</Text>
          {[['+15', 15], ['+1 h', 60]].map(([l, d]) => (
            <Pressable key={l} accessibilityRole="button" accessibilityLabel={`${l} minutes later`} onPress={() => onTime(shiftTime(time, d as number))} style={styles.step}>
              <Text style={styles.stepText}>{l}</Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: space.md },
  chip: { minHeight: touchTarget, paddingHorizontal: 13, justifyContent: 'center', borderRadius: 22, backgroundColor: color.surface, borderWidth: 1, borderColor: color.control },
  chipOn: { backgroundColor: color.teal, borderColor: color.teal },
  chipText: { fontFamily: font.ui, fontSize: type.label.size, color: color.ink },
  chipTextOn: { fontFamily: font.uiSemibold, color: color.onAccent },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 10 },
  step: { minWidth: touchTarget, minHeight: touchTarget, paddingHorizontal: 10, borderRadius: 12, borderWidth: 1, borderColor: color.control, backgroundColor: color.surface, alignItems: 'center', justifyContent: 'center' },
  stepText: { fontFamily: font.ui, fontSize: type.caption.size, color: color.textSecondary },
  value: { flex: 1, textAlign: 'center', fontFamily: font.headingBold, fontSize: type.title.size, color: color.ink },
});
