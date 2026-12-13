import { font, radius, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

/** The selected words, quoted on one line: what this conversation is about. Shown from the open note, never sent. */
export function RxQuote({ quote }: { quote: string }) {
  const t = useReaderTheme();
  return (
    <View accessible accessibilityLabel={`About: ${quote}`} style={[styles.box, { backgroundColor: t.panel, borderColor: t.border }]}>
      <View style={[styles.rule, { backgroundColor: t.tealLine }]} />
      <Text numberOfLines={1} style={[styles.text, { color: t.secondary }]}>{`“${quote}”`}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { flexDirection: 'row', alignItems: 'stretch', gap: 8, paddingVertical: 8, paddingHorizontal: 12, borderRadius: radius.md, borderWidth: 1 },
  rule: { width: 3, borderRadius: 2 },
  text: { flex: 1, minWidth: 0, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line },
});
