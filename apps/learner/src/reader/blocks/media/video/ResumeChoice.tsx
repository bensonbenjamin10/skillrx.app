import { Button } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { readerButtons, useReaderTheme } from '../../../theme';
import { clock } from './videoTime';

/**
 * A part of 2 minutes or more she left part-way (board ClipStates "A part of 2 minutes or more: resume"): "Start again"
 * and "Resume 1:20" (teal) in the play button's place. A shorter part has no resume offer: it just starts again.
 */
export function ResumeChoice({ at, onStart, onResume }: { at: number; onStart: () => void; onResume: () => void }) {
  const t = useReaderTheme();
  const colors = readerButtons(t);
  return (
    <View style={styles.row}>
      <Button variant="secondary" size="md" label="Start again" accessibilityLabel="Start the clip again" onPress={onStart} colors={colors} />
      <Button variant="primary" size="md" label={`Resume ${clock(at)}`} accessibilityLabel={`Resume the clip at ${clock(at)}`} onPress={onResume} colors={colors} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', justifyContent: 'center' },
});
