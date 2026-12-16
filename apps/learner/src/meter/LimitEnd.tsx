import { font, space, type } from '@skillrx/tokens';
import { Button, useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { DueCardsButton } from '../recall/DueCardsButton';
import { readerButtons, readerQuietButtons, useReaderTheme } from '../reader/theme';
import { stopLine } from './limitView';
import { useLimitDay } from './useLimitDay';

/**
 * Where the note stops at the limit (boards ReaderPhone, ReaderTablet; rule 11, D-89): after the section the doctor was
 * in, never mid-sentence. "You finished this section. Free reading is back at 4 am.", then "Recall N cards now · free"
 * (filled) when cards are due, and See plans (outlined). On a phone the buttons run from margin to margin, as the
 * note's own Finish button does (board ReaderLayout, rule 1).
 */
export function LimitEnd({ nothingOpen, resetsAt, onPlans }: { nothingOpen: boolean; resetsAt: string | null; onPlans: () => void }) {
  const t = useReaderTheme();
  const lane = useReaderLayout().markLane;
  const day = useLimitDay(true);
  return (
    <View style={[styles.end, { marginLeft: -lane, borderTopColor: t.track }]}>
      <Text style={[styles.text, { color: t.muted }]}>{stopLine(nothingOpen, resetsAt)}</Text>
      <DueCardsButton due={day?.due ?? 0} colors={readerButtons(t)} />
      <Button label="See plans" variant="secondary" onPress={onPlans} colors={readerQuietButtons(t)} />
    </View>
  );
}

const styles = StyleSheet.create({
  end: { marginTop: space.lg, paddingTop: space.lg, gap: space.md, borderTopWidth: 1 },
  text: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, textAlign: 'center' },
});
