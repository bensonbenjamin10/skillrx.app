import { font, touchTarget, type } from '@skillrx/tokens';
import { BONES, ReaderScreen, Skeleton, StatePanel } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { readerFailureCopy } from './failure';
import { readerPalette, useReaderTheme } from './theme';
import type { LoadFailure } from './useTopicData';

/**
 * The reader before the note is in (board "States"): the shapes of real blocks while loading, never a spinner; then
 * offline, not available or a failure, each with a way on, in the reading theme the doctor picked.
 */
export function ReaderStates({ failure, onRetry, onClose }: { failure: LoadFailure | null; onRetry: () => void; onClose: () => void }) {
  const t = useReaderTheme();
  const header = (
    <View style={[styles.bar, { borderBottomColor: t.bar }]}>
      <Pressable accessibilityRole="button" accessibilityLabel="Close topic" onPress={onClose} style={styles.icon}>
        <Text style={[styles.x, { color: t.ink }]}>✕</Text>
      </Pressable>
    </View>
  );
  const c = failure ? readerFailureCopy(failure) : null;
  return (
    <ReaderScreen background={t.page} header={header}>
      <View style={c ? styles.box : styles.bones}>
        {c ? (
          <StatePanel
            title={c.title}
            body={c.body}
            palette={readerPalette(t)}
            actions={[c.retry ? { label: 'Try again', onPress: onRetry } : { label: 'Back to Today', onPress: onClose }]}
          />
        ) : (
          <Skeleton bones={BONES.note} label="Loading the note" tint={t.track} />
        )}
      </View>
    </ReaderScreen>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', paddingHorizontal: 12, paddingVertical: 6, borderBottomWidth: 1 },
  icon: { width: touchTarget, height: touchTarget, alignItems: 'center', justifyContent: 'center' },
  x: { fontFamily: font.ui, fontSize: type.lead.size },
  bones: { paddingTop: 24 },
  box: { marginTop: 32 },
});
