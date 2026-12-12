import type { Span } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../../theme';
import { Rich } from '../Rich';

/** The case card: the opening and each line the steps added so far; the line this step added says "New". */
export function LessonCase({ lines }: { lines: Array<{ text: readonly Span[]; isNew: boolean }> }) {
  const t = useReaderTheme();
  if (!lines.length) return null;
  return (
    <View style={[styles.box, { backgroundColor: t.panel }]}>
      <Text style={[styles.label, { color: t.muted }]}>Case</Text>
      {lines.map((l, i) => (
        <View key={i} style={styles.line}>
          {l.isNew ? <Text style={[styles.new, { color: t.tealText, backgroundColor: t.tealTint }]}>New</Text> : null}
          <Rich spans={l.text} style={[styles.text, styles.grow, { color: t.ink }]} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 14, gap: 4 },
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  line: { flexDirection: 'row', gap: 6, alignItems: 'flex-start' },
  grow: { flex: 1 },
  new: {
    marginTop: 3,
    fontFamily: font.uiSemibold,
    fontSize: type.small.size,
    lineHeight: type.small.line,
    borderRadius: radius.xs,
    paddingHorizontal: 6,
    overflow: 'hidden',
  },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: 22 },
});
