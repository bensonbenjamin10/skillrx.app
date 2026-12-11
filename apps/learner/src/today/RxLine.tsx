import { color, font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

/** Rx's one line on the session card: the small Rx mark and the reason. */
export function RxLine({ text, large }: { text: string; large: boolean }) {
  return (
    <View style={styles.row}>
      <View style={[styles.mark, large && styles.markLarge]}><Text style={styles.markText}>Rx</Text></View>
      <Text style={[styles.text, large && styles.textLarge]}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  mark: { width: 22, height: 22, borderRadius: 7, backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  markLarge: { width: 24, height: 24 },
  markText: { fontFamily: font.headingBold, fontSize: type.small.size, color: color.onAccent },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.sessionReason },
  textLarge: { fontSize: type.label.size, lineHeight: type.label.line },
});
