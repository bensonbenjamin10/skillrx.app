import { font, radius, type } from '@skillrx/tokens';
import type { Confidence } from '@skillrx/contracts';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from './theme';

/**
 * Sure / Guessing before the reveal (canon 07): every answer records confidence. Shown once an option is picked; one
 * tap sends the answer with it (board "Warm-up").
 */
export function ConfidenceButtons({ onAnswer, disabled }: { onAnswer: (c: Confidence) => void; disabled?: boolean }) {
  const t = useReaderTheme();
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Guessing: send my answer as a guess"
        disabled={disabled}
        onPress={() => onAnswer('guess')}
        style={({ pressed }) => [styles.button, { borderWidth: 1.5, borderColor: t.teal }, (pressed || disabled) && styles.dim]}
      >
        <Text style={[styles.label, { color: t.tealText }]}>Guessing</Text>
      </Pressable>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Sure: send my answer as sure"
        disabled={disabled}
        onPress={() => onAnswer('sure')}
        style={({ pressed }) => [styles.button, { backgroundColor: t.teal }, (pressed || disabled) && styles.dim]}
      >
        <Text style={[styles.label, { color: t.onAccent }]}>Sure</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  button: { flex: 1, height: 48, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size },
  dim: { opacity: 0.6 },
});
