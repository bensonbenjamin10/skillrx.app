import { Button } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { readerButtons, useReaderTheme } from '../../../theme';
import { clock } from './videoTime';

/**
 * A part of 2 minutes or more she left part-way (board ClipStates "A part of 2 minutes or more: resume"): a row under
 * the poster, on the page, of two equal buttons, "Start again" and "Resume 1:20" (teal). They take the place of the
 * play button, which the poster then leaves out. A shorter part has no resume offer: it just starts again.
 */
export function ResumeChoice({ at, onStart, onResume, inset }: { at: number; onStart: () => void; onResume: () => void; inset: number }) {
  const t = useReaderTheme();
  const colors = readerButtons(t);
  return (
    <View style={[styles.row, { paddingHorizontal: inset }]}>
      <Button variant="secondary" size="md" label="Start again" accessibilityLabel="Start the clip again" onPress={onStart} colors={colors} style={styles.button} />
      <Button variant="primary" size="md" label={`Resume ${clock(at)}`} accessibilityLabel={`Resume the clip at ${clock(at)}`} onPress={onResume} colors={colors} style={styles.button} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10 },
  button: { flex: 1 },
});
