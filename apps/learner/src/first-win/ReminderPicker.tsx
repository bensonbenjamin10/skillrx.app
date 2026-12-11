import { color, font, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { QUICK_TIMES, shiftTime, timeLabel } from './reminder';

/**
 * "When should I remind you?" (board "First win"): three quick times and Other…, which opens a stepper (15-minute
 * steps, an hour at a time with the outer buttons) for any time of day. The four chips share the row equally, like
 * onboarding's daily time; the stepper under Other… shows the time it holds.
 */
export function ReminderPicker({ time, onTime }: { time: string; onTime: (t: string) => void }) {
  const quick = (QUICK_TIMES as readonly string[]).includes(time);
  const [other, setOther] = useState(!quick);
  const chip = (key: string, label: string, selected: boolean, onPress: () => void) => (
    <Button key={key} variant="chip" accessibilityRole="radio" selected={selected} label={label} onPress={onPress} style={styles.equal} />
  );
  return (
    <View>
      <View style={styles.chips} accessibilityRole="radiogroup" accessibilityLabel="Reminder time">
        {QUICK_TIMES.map((t) => chip(t, timeLabel(t), !other && time === t, () => { setOther(false); onTime(t); }))}
        {chip('other', 'Other…', other, () => setOther(true))}
      </View>
      {other ? (
        <View style={styles.stepper}>
          {[['−1 h', -60, 'An hour earlier'], ['−15', -15, '15 minutes earlier']].map(([l, d, a]) => (
            <Button key={l} variant="chip" label={l as string} accessibilityLabel={a as string} onPress={() => onTime(shiftTime(time, d as number))} />
          ))}
          <Text style={styles.value} accessibilityLiveRegion="polite">{timeLabel(time)}</Text>
          {[['+15', 15, '15 minutes later'], ['+1 h', 60, 'An hour later']].map(([l, d, a]) => (
            <Button key={l} variant="chip" label={l as string} accessibilityLabel={a as string} onPress={() => onTime(shiftTime(time, d as number))} />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  chips: { flexDirection: 'row', gap: space.sm, marginTop: space.md },
  equal: { flex: 1 },
  stepper: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.md },
  value: { flex: 1, textAlign: 'center', fontFamily: font.headingBold, fontSize: type.title.size, color: color.ink },
});
