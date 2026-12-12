import { Button, Sheet } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { readerButtons, useReaderTheme } from './theme';

/**
 * The explanation as a sheet over the note (board "Explain"): the note stays where it was beneath a scrim, so closing
 * it ("Keep reading", the ✕, a tap on the scrim, Back) returns the doctor to the same line. A bottom sheet on phones;
 * on a tablet without room for the side panel the one `Sheet`'s centred card, at most 640 wide (A17, A3-02), in the
 * reader's theme. "Keep reading" is pinned under the scrolling explanation, so it is always in view (device test 12 Dec:
 * on a phone it sat below the fold).
 */
export function ExplanationSheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  const t = useReaderTheme();
  return (
    <Sheet open={open} onClose={onClose} closeLabel="Close and keep reading" colors={{ surface: t.sheet, scrim: t.scrim, handle: t.control, close: t.secondary }}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {children}
      </ScrollView>
      <Button label="Keep reading" onPress={onClose} colors={readerButtons(t)} style={styles.keep} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  scroll: { flexShrink: 1 },
  content: { paddingTop: 6, paddingBottom: 8 },
  keep: { marginTop: 8 },
});
