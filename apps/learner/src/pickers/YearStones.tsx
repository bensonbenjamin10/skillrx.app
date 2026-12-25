import { color, font, openNotes, space, type } from '@skillrx/tokens';
import { radioKeys } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

const YEARS = ['First', 'Second', 'Third'] as const;
const STONE = 42;

/** The year of residency, as three stones on one line: hers is filled, the years behind her are tinted. */
export function YearStones({ value, onChange }: { value: number | null; onChange: (year: number) => void }) {
  return (
    <View style={styles.row} accessibilityRole="radiogroup" accessibilityLabel="Year of residency">
      <View style={styles.line} />
      {YEARS.map((word, i) => {
        const year = i + 1;
        const on = value === year;
        return (
          <Pressable
            key={word}
            accessibilityRole="radio"
            accessibilityState={{ selected: on, checked: on }}
            aria-checked={on}
            accessibilityLabel={`${word} year`}
            onPress={() => onChange(year)}
            {...radioKeys(() => onChange(year), on || (value === null && i === 0))}
            style={({ pressed }) => [styles.stop, pressed && styles.pressed]}
          >
            <View style={[styles.stone, value !== null && year < value && styles.past, on && styles.on]}>
              <Text allowFontScaling={false} style={[styles.number, on && styles.onText]}>{year}</Text>
            </View>
            <Text style={styles.word}>{word}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
  line: { position: 'absolute', left: '16%', right: '16%', top: STONE / 2 - 3, height: 6, borderRadius: 3, backgroundColor: openNotes.sand, opacity: 0.6 },
  stop: { flex: 1, alignItems: 'center', gap: 2, paddingBottom: space.xs },
  pressed: { transform: [{ scale: 0.96 }] },
  stone: { width: STONE, height: STONE, borderRadius: STONE / 2, alignItems: 'center', justifyContent: 'center', borderWidth: 2.5, borderColor: openNotes.sand, backgroundColor: color.surface },
  past: { backgroundColor: openNotes.tileDeep },
  on: { backgroundColor: color.teal, borderColor: color.teal, transform: [{ scale: 1.08 }] },
  number: { fontFamily: font.headingBold, fontSize: type.lead.size, color: color.ink },
  onText: { color: color.onAccent },
  word: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
});
