import { BONES, ReaderScreen, Skeleton, StatePanel, READER_BAR, useReaderLayout } from '@skillrx/ui';
import { StyleSheet, View } from 'react-native';
import { BackChevron } from '../library/book/BackChevron';
import { readerFailureCopy } from './failure';
import { readerPalette, useReaderTheme } from './theme';
import type { LoadFailure } from './useTopicData';

/**
 * The reader before the note is in (board "States"): the shapes of real blocks while loading, never a spinner; then
 * offline, not available or a failure, each with a way on, in the reading theme the doctor picked.
 */
export function ReaderStates({ failure, onRetry, onClose }: { failure: LoadFailure | null; onRetry: () => void; onClose: () => void }) {
  const t = useReaderTheme();
  const { layoutClass, sectionsWidth, contentWidth } = useReaderLayout();
  const phone = layoutClass === 'phone';
  const bar = (
    <View style={[styles.bar, phone ? null : styles.wide]}>
      <BackChevron onPress={onClose} label="Back" tint={t.ink} />
    </View>
  );
  const c = failure ? readerFailureCopy(failure) : null;
  return (
    <ReaderScreen background={t.page} bar={bar} keepBar>
      {/* The shapes stand where the note's column will: past the section list that comes in with it. */}
      <View style={c ? styles.box : [styles.bones, { marginLeft: sectionsWidth, width: contentWidth }]}>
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
  // Where the note's own bar puts its back button, so it stays under her finger as the note comes in.
  bar: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingBottom: 4 },
  wide: { paddingHorizontal: READER_BAR.pad, paddingBottom: 0 },
  bones: { paddingTop: 24 },
  box: { marginTop: 32 },
});
