import { font, readerTheme, type, updateType } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

const t = readerTheme.paper;

/** An update's running words, in the notes' reading face: a paragraph, a list, or a heading. */
export function Prose({ text, items, heading }: { text?: string; items?: readonly string[]; heading?: string }) {
  if (heading)
    return (
      <Text accessibilityRole="header" aria-level={2} style={styles.heading}>
        {heading}
      </Text>
    );
  if (items)
    return (
      <View role="list" style={styles.list}>
        {items.map((x, i) => (
          <View key={i} role="listitem" style={styles.item}>
            <View style={styles.dot} />
            <Text style={[styles.text, styles.fill]}>{x}</Text>
          </View>
        ))}
      </View>
    );
  return <Text style={styles.text}>{text}</Text>;
}

const styles = StyleSheet.create({
  text: { fontFamily: font.note, fontSize: type.read.size, lineHeight: type.read.line, color: t.body },
  heading: { marginTop: 12, fontFamily: font.heading, fontSize: updateType.heading.size, lineHeight: updateType.heading.line, color: t.ink },
  list: { gap: 8 },
  item: { flexDirection: 'row', gap: 12 },
  fill: { flex: 1 },
  dot: { width: 7, height: 7, borderRadius: 4, marginTop: 11, backgroundColor: t.teal },
});
