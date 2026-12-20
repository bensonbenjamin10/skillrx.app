import { font, space, type } from '@skillrx/tokens';
import { Button, useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { DueCardsButton } from '../recall/DueCardsButton';
import { readerButtons, readerQuietButtons, useReaderTheme } from '../reader/theme';
import { stopButtons, stopLine } from './limitView';

/**
 * Where the note stops at the limit (boards ReaderPhone, ReaderTablet; rule 11, D-89): after the section the doctor was
 * in, never mid-sentence. "You finished this section. Free reading is back at 4 am.", then "Recall N cards now · free"
 * (filled) when cards are due, and See plans (outlined). On a phone the buttons run from margin to margin, as the
 * note's own Finish button does (board ReaderLayout, rule 1). The count comes from the reader, read once as the limit
 * starts (review H1); until it is known the buttons wait together, so Recall is never put in above See plans.
 */
export function LimitEnd({ nothingOpen, resetsAt, due, onPlans }: { nothingOpen: boolean; resetsAt: string | null; due: number | null; onPlans: () => void }) {
  const t = useReaderTheme();
  const lane = useReaderLayout().markLane;
  const buttons = stopButtons(due);
  return (
    <View style={[styles.end, { marginLeft: -lane, borderTopColor: t.track }]}>
      <Text style={[styles.text, { color: t.muted }]}>{stopLine(nothingOpen, resetsAt)}</Text>
      {buttons ? (
        <>
          {buttons.recall ? <DueCardsButton due={due ?? 0} colors={readerButtons(t)} /> : null}
          <Button label="See plans" variant="secondary" onPress={onPlans} colors={readerQuietButtons(t)} />
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  end: { marginTop: space.lg, paddingTop: space.lg, gap: space.md, borderTopWidth: 1 },
  text: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, textAlign: 'center' },
});
