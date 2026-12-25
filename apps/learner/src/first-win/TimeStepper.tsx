import { color, font, numerals, space, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { FOCUSABLE, NO_RING, useFocusOnArrival } from '../me/deletion/useFocusOnArrival';
import { shiftTime, timeLabel } from './reminder';

const STEPS = [
  ['−1 h', -60, 'An hour earlier'],
  ['−15 m', -15, '15 minutes earlier'],
  ['+15 m', 15, '15 minutes later'],
  ['+1 h', 60, 'An hour later'],
] as const;

/** Any time of day: the time over its four steps, which share the row, so none runs past the edge (A3-12). */
export function TimeStepper({ time, onTime, met = false }: { time: string; onTime: (t: string) => void; /** It took the place of the button that opened it: the focus goes to its time. */ met?: boolean }) {
  const ref = useFocusOnArrival(met);
  return (
    <View style={styles.box}>
      <Text ref={ref} {...(met ? FOCUSABLE : null)} style={[styles.value, NO_RING]} accessibilityLiveRegion="polite">{timeLabel(time)}</Text>
      <View style={styles.row}>
        {STEPS.map(([label, minutes, said]) => (
          <Button key={label} variant="chip" label={label} accessibilityLabel={said} onPress={() => onTime(shiftTime(time, minutes))} style={styles.step} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { marginTop: space.md },
  value: { textAlign: 'center', fontFamily: font.headingBold, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink, ...numerals },
  row: { flexDirection: 'row', alignItems: 'center', gap: space.sm, marginTop: space.md },
  step: { flex: 1 },
});
