import { space } from '@skillrx/tokens';
import { Button, CHIP_ROW, useChipsPerRow } from '@skillrx/ui';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { QUICK_TIMES, timeLabel } from './reminder';
import { TimeStepper } from './TimeStepper';

/**
 * "When should I remind you?" (Me → Notifications): three quick times and Other…, which opens a stepper (15-minute
 * steps, an hour at a time with the outer buttons) for any time of day. The four chips share one row from a 360 phone up,
 * like onboarding's daily time, and sit two by two only below that (the layout seam decides). The chip always says
 * "Other…": the stepper under it shows the custom time, in one layout at every size, the time over its four steps.
 * `disabled`: the reminder is off, so no chip is chosen and none can be.
 */
export function ReminderPicker({ time, onTime, disabled }: { time: string; onTime: (t: string) => void; disabled?: boolean }) {
  const quick = (QUICK_TIMES as readonly string[]).includes(time);
  const perRow = useChipsPerRow(QUICK_TIMES.length + 1, 'form');
  const [other, setOther] = useState(!quick);
  const chip = (key: string, label: string, selected: boolean, onPress: () => void, a11y?: string) => (
    <Button key={key} variant="chip" accessibilityRole="radio" accessibilityLabel={a11y} selected={!disabled && selected} disabled={disabled} label={label} onPress={onPress} style={perRow === 2 ? styles.half : styles.equal} />
  );
  return (
    <View>
      <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Reminder time">
        {QUICK_TIMES.map((t) => chip(t, timeLabel(t), !other && time === t, () => { setOther(false); onTime(t); }))}
        {chip('other', 'Other…', other, () => setOther(true), other ? `Other time: ${timeLabel(time)}` : 'Other time')}
      </View>
      {other && !disabled ? <TimeStepper time={time} onTime={onTime} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: CHIP_ROW.gap, marginTop: space.md },
  equal: { flex: 1 },
  /** Two to a row: a basis under half (the gap takes the rest), grown to share the row equally. */
  half: { flexBasis: '40%', flexGrow: 1 },
});
