import { font, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { readerButtons, useReaderTheme } from '../theme';

const GAP = 8;

/**
 * Rx's "Ask next" questions under an answer, as chips beside their label. Where the chips do not all fit beside the
 * label (a narrow panel, a phone's sheet), the label takes its own line and the chips start at the left edge under
 * it, wrapping from there (the design thread's ruling on PR 145): no chip hangs beside the label over a second row.
 */
export function AskNext({ questions, disabled, onAsk }: { questions: readonly string[]; disabled: boolean; onAsk: (question: string) => void }) {
  const t = useReaderTheme();
  // The row's width, the label's and each chip's own: the chips' widths do not depend on where they are put. A chip is
  // known by its place and its words, so a new answer's chips are measured afresh and an old answer's are not counted.
  const [row, setRow] = useState(0);
  const [label, setLabel] = useState(0);
  const [widths, setWidths] = useState<Record<string, number>>({});
  const keys = questions.map((q, i) => `${i}:${q}`);
  const chips = keys.reduce((sum, k) => sum + (widths[k] ?? 0) + GAP, 0);
  const measured = (key: string, width: number): void => setWidths((was) => (was[key] === width ? was : { ...was, [key]: width }));
  const stacked = row > 0 && label > 0 && label + chips > row + 0.5;
  return (
    <View style={styles.next} onLayout={(e) => setRow(e.nativeEvent.layout.width)}>
      <View style={stacked ? styles.ownLine : null}>
        <Text onLayout={(e) => setLabel(e.nativeEvent.layout.width)} style={[styles.label, { color: t.muted }]}>Ask next</Text>
      </View>
      {questions.map((q, i) => (
        <View key={keys[i]} style={styles.chipBox} onLayout={(e) => measured(keys[i]!, e.nativeEvent.layout.width)}>
          <Button variant="chip" label={q} disabled={disabled} onPress={() => onAsk(q)} colors={readerButtons(t)} style={styles.chip} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  next: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: GAP },
  // The label alone on the first line: whatever follows starts at the left edge.
  ownLine: { width: '100%', alignItems: 'flex-start' },
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  chipBox: { maxWidth: '100%' },
  chip: { maxWidth: '100%' },
});
