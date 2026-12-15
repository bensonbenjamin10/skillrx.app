import { font, radius, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { InkLine } from './engine';
import { InkPreview } from './InkPreview';
import { DIMMED_OPACITY } from './paint';
import { asWritten } from './preview';
import type { InkSettle } from './useNoteInk';
import { readerButtons, useReaderTheme } from '../theme';

const PREVIEW_MAX = 120;

interface Props {
  lines: readonly InkLine[];
  /** Absent while the note on screen is older than the list: the ink shows, and the question waits. */
  settle?: (how: InkSettle) => Promise<boolean>;
}

/**
 * Ink on a section that changed since she wrote on it (board PenStates, "The section changed after you wrote on it"):
 * dimmed, beside the words and never over them, with "Written before this section changed. Does it still belong
 * here?" and Delete or Keep it. Each is one change sent at once; one that does not go through says so and leaves
 * the ink as it was (no offline queue before R1-168).
 */
export function ChangedInkCard({ lines, settle }: Props) {
  const t = useReaderTheme();
  const [busy, setBusy] = useState<InkSettle | null>(null);
  const [failed, setFailed] = useState(false);
  const send = (how: InkSettle) => {
    if (!settle || busy) return;
    setBusy(how);
    setFailed(false);
    void settle(how).then((ok) => {
      setBusy(null);
      setFailed(!ok);
    });
  };
  return (
    <View style={[styles.card, { borderColor: t.border, backgroundColor: t.surface }]}>
      <Text style={[styles.label, { color: t.muted }]}>Your ink</Text>
      <InkPreview lines={asWritten(lines)} maxHeight={PREVIEW_MAX} opacity={DIMMED_OPACITY} />
      <Text style={[styles.ask, { color: t.secondary }]}>{settle ? 'Written before this section changed. Does it still belong here?' : 'Written before this section changed.'}</Text>
      {settle ? (
        <View style={styles.row}>
          <Button variant="secondary" size="md" label="Delete" accessibilityLabel="Delete this ink" busy={busy === 'erase'} disabled={busy === 'keep'} onPress={() => send('erase')} colors={readerButtons(t)} style={styles.one} />
          <Button size="md" label="Keep it" accessibilityLabel="Keep this ink here" busy={busy === 'keep'} disabled={busy === 'erase'} onPress={() => send('keep')} colors={readerButtons(t)} style={styles.one} />
        </View>
      ) : null}
      {failed ? <Text accessibilityLiveRegion="polite" style={[styles.ask, { color: t.danger }]}>Couldn’t save. Try again.</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 14, gap: 8 },
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  ask: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  row: { flexDirection: 'row', gap: 8 },
  one: { flex: 1 },
});
