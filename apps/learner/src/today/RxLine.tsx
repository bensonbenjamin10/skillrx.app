import { color, font, type } from '@skillrx/tokens';
import { RxMark } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { lastWordsTogether } from './labels';

/** Rx's one line on the session card: the small Rx mark and the reason, whose last two words wrap together. */
export function RxLine({ text, large }: { text: string; large: boolean }) {
  return (
    <View style={styles.row}>
      <RxMark size={24} />
      <Text style={[styles.text, large && styles.textLarge]}>{lastWordsTogether(text)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  text: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.sessionReason },
  textLarge: { fontSize: type.label.size, lineHeight: type.label.line },
});
