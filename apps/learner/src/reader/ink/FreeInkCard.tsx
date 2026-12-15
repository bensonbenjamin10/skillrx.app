import { font, radius, type } from '@skillrx/tokens';
import { Button } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import type { InkLine } from './engine';
import { InkPreview } from './InkPreview';
import { asWritten, writtenOn } from './preview';
import { readerButtons, useReaderTheme } from '../theme';

/** The tallest her ink stands in the card; "See it as written" shows it whole. */
const PREVIEW_MAX = 120;

/**
 * Free ink (boards PenStates "Free ink at another width or text size", PenWeb2): ink written at another width, text
 * size or platform cannot sit over the same words, so it stands in a card after its section's words, "Your ink ·
 * Written on your tablet", with "See it as written". On the web this is the only way `px` ink shows (the web never
 * writes it).
 */
export function FreeInkCard({ lines, onSee }: { lines: readonly InkLine[]; onSee: () => void }) {
  const t = useReaderTheme();
  const label = `Your ink · ${writtenOn(lines)}`;
  return (
    <View style={[styles.card, { borderColor: t.control, backgroundColor: t.surface }]}>
      <View style={styles.text}>
        <Text accessibilityLabel={`${label}, handwriting`} style={[styles.label, { color: t.muted }]}>{label}</Text>
        <InkPreview lines={asWritten(lines)} maxHeight={PREVIEW_MAX} />
      </View>
      <Button variant="link" size="md" label="See it as written" accessibilityLabel="See your ink as written" onPress={onSee} colors={readerButtons(t)} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderStyle: 'dashed', borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 14 },
  text: { flex: 1, gap: 6 },
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
});
