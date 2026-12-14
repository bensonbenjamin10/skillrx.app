import { font, space, type } from '@skillrx/tokens';
import { Button, useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { readerButtons, useReaderTheme } from '../reader/theme';
import { limitEndLine } from './model';

/**
 * Where the note stops at the limit (board "Limit"): after the block the doctor was in, never mid-sentence. The plans
 * open from here; the place is saved. On a phone the button runs from margin to margin, as the note's own Finish
 * button does (board ReaderLayout, rule 1).
 */
export function LimitEnd({ nothingOpen, resetsAt, onPlans }: { nothingOpen: boolean; resetsAt: string | null; onPlans: () => void }) {
  const t = useReaderTheme();
  const lane = useReaderLayout().markLane;
  return (
    <View style={[styles.end, { marginLeft: -lane }]}>
      <Text style={[styles.text, { color: t.muted }]}>
        {limitEndLine(nothingOpen, resetsAt, new Date())}
      </Text>
      <Button label="See plans" variant="secondary" onPress={onPlans} colors={readerButtons(t)} />
    </View>
  );
}

const styles = StyleSheet.create({
  end: { marginTop: space.lg, gap: space.lg },
  text: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, textAlign: 'center' },
});
