import { font, radius, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { InkLine } from './engine';
import type { InkTargetProps } from './focus';
import { InkPreview } from './InkPreview';
import { DIMMED_OPACITY } from './paint';
import { asWritten } from './preview';
import { OFFLINE_LEAD, OFFLINE_LINE } from './save/lines';
import { SETTLE_FAILED_LINE, type InkSettle, type SettleResult } from './settle';
import { readerButtons, useReaderTheme } from '../theme';

const PREVIEW_MAX = 120;

interface Props {
  lines: readonly InkLine[];
  ratios: ReadonlyMap<string, number>;
  /** Delete or keep this card's ink (`done` once taken and the list reloaded; `waiting`: a Keep it kept offline). */
  settle: (how: InkSettle) => Promise<SettleResult>;
  /** The block the ink was on is gone from the note: Delete only (a keep has no block to keep it on). */
  gone?: boolean;
  /** Where focus may land after a Delete or Keep it elsewhere in the section. */
  target?: InkTargetProps;
}

/**
 * Ink on a section that changed since she wrote on it (board PenStates, "The section changed after you wrote on it"):
 * dimmed, beside the words and never over them, with "Written before this section changed. Does it still belong
 * here?" and Delete or Keep it. Ink on a block the new version took out says so, with Delete only. Each press is one
 * change sent at once; its buttons stay off until the server has answered and the list is loaded again. One the
 * server did not take (an error, or ids it dropped) says "Couldn't save. Try again." and leaves the ink as it was. A
 * Keep it made offline is kept on the device: the card says so (board PenStates' offline line), Delete stays on, and the
 * card moves once it syncs and the list is read again (review M4).
 */
export function ChangedInkCard({ lines, ratios, settle, gone = false, target }: Props) {
  const t = useReaderTheme();
  const [busy, setBusy] = useState<InkSettle | null>(null);
  const [said, setSaid] = useState<'failed' | 'waiting' | null>(null);
  const send = (how: InkSettle) => {
    if (busy) return;
    setBusy(how);
    setSaid(null);
    void settle(how).then((r) => {
      // Taken: the reload has landed and this card is gone or new; the buttons stay off until it is.
      if (r === 'done') return;
      setBusy(null);
      setSaid(r);
    });
  };
  const waiting = said === 'waiting';
  const ask = gone ? 'Written on a part of this note that is no longer here.' : 'Written before this section changed. Does it still belong here?';
  return (
    <View style={[styles.card, { borderColor: t.border, backgroundColor: t.surface }]}>
      <Text {...target} style={[styles.label, { color: t.muted }, target?.style]}>Your ink</Text>
      <InkPreview lines={asWritten(lines, ratios)} maxHeight={PREVIEW_MAX} opacity={DIMMED_OPACITY} />
      <Text style={[styles.ask, { color: t.secondary }]}>{ask}</Text>
      <View style={styles.row}>
        <Button variant="secondary" size="md" label="Delete" accessibilityLabel="Delete this ink" busy={busy === 'erase'} disabled={!!busy} onPress={() => send('erase')} colors={readerButtons(t)} style={styles.one} />
        {gone ? null : <Button size="md" label="Keep it" accessibilityLabel="Keep this ink here" busy={busy === 'keep'} disabled={!!busy || waiting} onPress={() => send('keep')} colors={readerButtons(t)} style={styles.one} />}
      </View>
      {said === 'failed' ? <Text accessibilityLiveRegion="polite" style={[styles.ask, { color: t.danger }]}>{SETTLE_FAILED_LINE}</Text> : null}
      {waiting ? <Text accessibilityLiveRegion="polite" style={[styles.ask, { color: t.secondary }]}>{`${OFFLINE_LEAD} ${OFFLINE_LINE}`}</Text> : null}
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
