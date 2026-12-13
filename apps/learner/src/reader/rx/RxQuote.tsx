import { font, radius, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

/**
 * The selected words, quoted on one line: what this conversation is about. Shown from the open note, never sent, and
 * not selectable (a note's words are not copied). Nothing when the conversation was carried to a new version of the note.
 */
export function RxQuote({ quote }: { quote: string }) {
  const t = useReaderTheme();
  if (!quote) return null;
  return (
    <View accessible accessibilityLabel={`About: ${quote}`} style={[styles.box, { backgroundColor: t.panel, borderColor: t.border }]}>
      <View style={[styles.rule, { backgroundColor: t.tealLine }]} />
      <Text numberOfLines={1} selectable={false} style={[styles.text, { color: t.secondary }]}>{`“${quote}”`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'stretch', gap: 8, paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.md, borderWidth: 1 },
  rule: { width: 3, borderRadius: 2 },
  text: { flex: 1, minWidth: 0, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
