import { font, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useTextSize } from './textSize';
import { TEXT_STOPS } from './textStops';
import { useReaderTheme } from './theme';

const LAST = TEXT_STOPS.length - 1;
const NAMES = ['Smallest', 'Small', 'Medium', 'Large', 'Largest'] as const;

/** The text size's five stops between a small and a large A (board ReaderPhoneAa): the letters step, a stop is tapped. */
export function TextSizeRow({ onSize }: { onSize: (stop: number) => void }) {
  const t = useReaderTheme();
  const { stop } = useTextSize();
  const step = (by: 1 | -1, label: string, size: number) => {
    const to = stop + by;
    const off = to < 0 || to > LAST;
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: off }} disabled={off} onPress={() => onSize(to)} style={styles.letter}>
        <Text style={[styles.a, { fontSize: size, color: off ? t.muted : t.ink, opacity: off ? 0.5 : 1 }]} allowFontScaling={false}>A</Text>
      </Pressable>
    );
  };
  return (
    <View style={styles.row}>
      {step(-1, 'Smaller text', type.body.size)}
      <View accessibilityRole="radiogroup" accessibilityLabel="Text size" style={styles.stops}>
        <View style={[styles.rail, { backgroundColor: t.track }]} />
        {NAMES.map((name, i) => (
          <Pressable key={name} accessibilityRole="radio" accessibilityLabel={name} accessibilityState={{ checked: i === stop }} aria-checked={i === stop} onPress={() => onSize(i)} style={styles.stop}>
            <View style={[i === stop ? styles.here : styles.dot, { backgroundColor: i <= stop ? t.teal : t.muted }]} />
          </Pressable>
        ))}
      </View>
      {step(1, 'Larger text', type.noteHeading.size)}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  letter: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  a: { fontFamily: font.note },
  stops: { flex: 1, flexDirection: 'row', height: touchTarget },
  rail: { position: 'absolute', left: '10%', right: '10%', top: touchTarget / 2 - 1, height: 2 },
  stop: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  dot: { width: 6, height: 6, borderRadius: 3 },
  here: { width: 14, height: 14, borderRadius: 7 },
});
