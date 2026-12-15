import { font, radius, type } from '@skillrx/tokens';
import { Button, useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import type { InkLine } from './engine';
import type { InkTargetProps } from './focus';
import { InkPreview } from './InkPreview';
import { asWritten, writtenOn } from './preview';
import { readerButtons, useReaderTheme } from '../theme';

/** The tallest her ink stands in the card; "See it as written" shows it whole. */
const PREVIEW_MAX = 120;

interface Props {
  lines: readonly InkLine[];
  ratios: ReadonlyMap<string, number>;
  onSee: () => void;
  target?: InkTargetProps;
}

/**
 * Free ink (boards PenStates "Free ink at another width or text size", PenWeb2): ink written at another width, text
 * size or platform cannot sit over the same words, so a section's such ink stands in one card after the section's
 * words, "Your ink · Written on your tablet", with "See it as written". On the web this is the only way `px` ink shows
 * (the web never writes it). On a phone the card stacks (M5): the label on its line, the ink at the card's full
 * width so handwriting stays readable, then "See it as written" under it. The phone card waits for its design pass.
 */
export function FreeInkCard({ lines, ratios, onSee, target }: Props) {
  const t = useReaderTheme();
  const phone = useReaderLayout().layoutClass === 'phone';
  const label = `Your ink · ${writtenOn(lines)}`;
  return (
    <View style={[styles.card, phone ? styles.stacked : styles.side, { borderColor: t.control, backgroundColor: t.surface }]}>
      <View style={phone ? styles.whole : styles.text}>
        <Text {...target} accessibilityLabel={`${label}, handwriting`} numberOfLines={phone ? 1 : undefined} style={[styles.label, { color: t.muted }, target?.style]}>{label}</Text>
        <InkPreview lines={asWritten(lines, ratios)} maxHeight={PREVIEW_MAX} />
      </View>
      <Button variant="link" size="md" label="See it as written" accessibilityLabel="See your ink as written" onPress={onSee} colors={readerButtons(t)} style={phone ? styles.end : undefined} />
    </View>
  );
}

const styles = StyleSheet.create({
  card: { gap: 12, borderWidth: 1, borderStyle: 'dashed', borderRadius: radius.md, paddingVertical: 10, paddingHorizontal: 14 },
  side: { flexDirection: 'row', alignItems: 'center' },
  stacked: { flexDirection: 'column', gap: 8 },
  text: { flex: 1, gap: 6 },
  whole: { alignSelf: 'stretch', gap: 6 },
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  end: { alignSelf: 'flex-end' },
});
