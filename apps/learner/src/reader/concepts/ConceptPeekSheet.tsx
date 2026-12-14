import { Sheet } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet } from 'react-native';
import { useReaderTheme } from '../theme';

/** No scrim (board LinkPeekPhone): the term stays seen, tinted, above the sheet; a tap on the note closes it. */
const CLEAR = 'rgba(0,0,0,0)';

/** A phone's peek: the one `Sheet` from the bottom, its content drawing its own ✕ beside "Concept". */
export function ConceptPeekSheet({ open, onClose, onDismiss, children }: { open: boolean; onClose: () => void; onDismiss?: () => void; children: ReactNode }) {
  const t = useReaderTheme();
  return (
    <Sheet open={open} onClose={onClose} onDismiss={onDismiss} ownClose closeLabel="Close" accessibilityLabel="Concept" colors={{ surface: t.sheet, scrim: CLEAR, handle: t.control, close: t.secondary }}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
        {children}
      </ScrollView>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  scroll: { flexShrink: 1 },
  content: { paddingTop: 4 },
});
