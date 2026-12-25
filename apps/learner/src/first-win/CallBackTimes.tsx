import { color, font, numerals, radius, space, type } from '@skillrx/tokens';
import { Button, radioKeys } from '@skillrx/ui';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { QUICK_TIMES, timeLabel } from './reminder';
import { TimeStepper } from './TimeStepper';

const WHEN: Record<(typeof QUICK_TIMES)[number], string> = { '06:30': 'Before rounds', '13:00': 'At lunch', '21:00': 'After dinner' };

/** When Rx calls back: three times by the part of the day they fall in, or any other, a quarter of an hour at a time. */
export function CallBackTimes({ time, onTime }: { time: string; onTime: (t: string) => void }) {
  const [other, setOther] = useState(false);
  const pick = (t: string) => {
    setOther(false);
    onTime(t);
  };
  return (
    <>
      <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Reminder time">
        {QUICK_TIMES.map((t, i) => {
          const on = !other && time === t;
          return (
            <Pressable
              key={t}
              accessibilityRole="radio"
              accessibilityState={{ selected: on, checked: on }}
              aria-checked={on}
              accessibilityLabel={`${timeLabel(t)}, ${WHEN[t].toLowerCase()}`}
              onPress={() => pick(t)}
              {...radioKeys(() => pick(t), on || (other && i === 0))}
              style={({ pressed }) => [styles.card, on && styles.on, pressed && styles.pressed]}
            >
              <Text style={styles.time}>{timeLabel(t)}</Text>
              <Text style={styles.when}>{WHEN[t]}</Text>
            </Pressable>
          );
        })}
      </View>
      {other ? <TimeStepper time={time} onTime={onTime} met /> : <Button label="Pick another time" variant="link" onPress={() => setOther(true)} style={styles.other} />}
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: space.sm, marginTop: 14 },
  card: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: space.xs, minHeight: 76, paddingVertical: space.md, paddingHorizontal: 2, borderRadius: radius.lg, borderWidth: 1.5, borderColor: color.line, backgroundColor: color.surface },
  on: { borderColor: color.teal, backgroundColor: color.tealTint, boxShadow: `inset 0px 0px 0px 1px ${color.teal}` },
  pressed: { transform: [{ scale: 0.97 }] },
  time: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.label.line, color: color.ink, textAlign: 'center', ...numerals },
  when: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, textAlign: 'center' },
  other: { alignSelf: 'flex-start' },
});
