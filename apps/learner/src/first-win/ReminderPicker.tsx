import { color, font, space, type } from '@skillrx/tokens';
import { Button, CHIP_ROW, useChipsPerRow } from '@skillrx/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { QUICK_TIMES, shiftTime, timeLabel } from './reminder';

const STEPS = [
  ['−1 h', -60, 'An hour earlier'],
  ['−15 m', -15, '15 minutes earlier'],
  ['+15 m', 15, '15 minutes later'],
  ['+1 h', 60, 'An hour later'],
] as const;

/**
 * "When should I remind you?" (board "First win"): three quick times and Other…, which opens a stepper (15-minute
 * steps, an hour at a time with the outer buttons) for any time of day. The four chips share the row equally, like
 * onboarding's daily time, or sit two by two where a quarter of the column is too narrow for "10:45 pm" on one line (the
layout seam decides); a custom time shows on its own chip in place of "Other…". `disabled`: the reminder is off, so no chip
 * is chosen and none can be.
 */
export function ReminderPicker({ time, onTime, disabled }: { time: string; onTime: (t: string) => void; disabled?: boolean }) {
  const quick = (QUICK_TIMES as readonly string[]).includes(time);
  const perRow = useChipsPerRow(QUICK_TIMES.length + 1, 'form');
  const [other, setOther] = useState(!quick);
  const chip = (key: string, label: string, selected: boolean, onPress: () => void, a11y?: string) => (
    <Button key={key} variant="chip" accessibilityRole="radio" accessibilityLabel={a11y} selected={!disabled && selected} disabled={disabled} label={label} onPress={onPress} style={perRow === 2 ? styles.half : styles.equal} />
  );
  const step = ([l, d, a]: (typeof STEPS)[number]) => (
    <Button key={l} variant="chip" label={l} accessibilityLabel={a} onPress={() => onTime(shiftTime(time, d))} style={perRow === 2 ? styles.equal : undefined} />
  );
  return (
    <View>
      <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Reminder time">
        {QUICK_TIMES.map((t) => chip(t, timeLabel(t), !other && time === t, () => { setOther(false); onTime(t); }))}
        {chip('other', other && !quick ? timeLabel(time) : 'Other…', other, () => setOther(true), other && !quick ? `Other: ${timeLabel(time)}` : 'Other time')}
      </View>
      {other && !disabled ? (
        perRow === 2 ? (
          // A narrow column: the time over its four steps, which share the row, so none runs past the edge.
          <View style={styles.stepperNarrow}>
            <Text style={styles.value} accessibilityLiveRegion="polite">{timeLabel(time)}</Text>
            <View style={styles.stepper}>{STEPS.map(step)}</View>
          </View>
        ) : (
          <View style={styles.stepper}>
            {STEPS.slice(0, 2).map(step)}
            <Text style={[styles.value, styles.grow]} accessibilityLiveRegion="polite">{timeLabel(time)}</Text>
            {STEPS.slice(2).map(step)}
          </View>
        )
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: CHIP_ROW.gap, marginTop: space.md },
  equal: { flex: 1 },
  /** Two to a row: a basis under half (the gap takes the rest), grown to share the row equally. */
  half: { flexBasis: '40%', flexGrow: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.md },
  stepperNarrow: { marginTop: space.md },
  grow: { flex: 1 },
  value: { textAlign: 'center', fontFamily: font.headingBold, fontSize: type.title.size, color: color.ink },
});
