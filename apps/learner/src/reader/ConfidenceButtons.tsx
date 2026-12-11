import { Button } from '@skillrx/ui';
import type { Confidence } from '@skillrx/contracts';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { readerButtons, useReaderTheme } from './theme';

/**
 * Sure / Guessing before the reveal (canon 07): every answer records confidence. Shown once an option is picked; one
 * tap sends the answer with it (board "Warm-up"). The pair is symmetric (round 2, A18): both outlined at rest, so
 * neither is recommended; the one tapped fills.
 */
export function ConfidenceButtons({ onAnswer, disabled }: { onAnswer: (c: Confidence) => void; disabled?: boolean }) {
  const t = useReaderTheme();
  const [tapped, setTapped] = useState<Confidence | null>(null);
  const send = (c: Confidence) => {
    setTapped(c);
    onAnswer(c);
  };
  return (
    <View style={styles.row}>
      <Button size="md" variant={tapped === 'guess' ? 'primary' : 'secondary'} label="Guessing" accessibilityLabel="Guessing: send my answer as a guess" disabled={disabled} onPress={() => send('guess')} colors={readerButtons(t)} style={styles.one} />
      <Button size="md" variant={tapped === 'sure' ? 'primary' : 'secondary'} label="Sure" accessibilityLabel="Sure: send my answer as sure" disabled={disabled} onPress={() => send('sure')} colors={readerButtons(t)} style={styles.one} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 8 },
  one: { flex: 1 },
});
