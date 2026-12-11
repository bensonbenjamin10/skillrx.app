import { Button } from '@skillrx/ui';
import type { Confidence } from '@skillrx/contracts';
import { StyleSheet, View } from 'react-native';
import { readerButtons, useReaderTheme } from './theme';

/**
 * Sure / Guessing before the reveal (canon 07): every answer records confidence. Shown once an option is picked; one
 * tap sends the answer with it (board "Warm-up").
 */
export function ConfidenceButtons({ onAnswer, disabled }: { onAnswer: (c: Confidence) => void; disabled?: boolean }) {
  const t = useReaderTheme();
  return (
    <View style={styles.row}>
      <Button size="md" variant="secondary" label="Guessing" accessibilityLabel="Guessing: send my answer as a guess" disabled={disabled} onPress={() => onAnswer('guess')} colors={readerButtons(t)} style={styles.one} />
      <Button size="md" label="Sure" accessibilityLabel="Sure: send my answer as sure" disabled={disabled} onPress={() => onAnswer('sure')} colors={readerButtons(t)} style={styles.one} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  one: { flex: 1 },
});
