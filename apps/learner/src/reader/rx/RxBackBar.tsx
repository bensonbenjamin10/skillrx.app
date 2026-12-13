import { font, type } from '@skillrx/tokens';
import { Button, RxMark } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { readerQuietButtons, useReaderTheme } from '../theme';

/**
 * On a phone a source chip takes the doctor to that section and the sheet steps aside; this bar, docked under the note,
 * says where they are and brings the answer back (the strip of board Rx2ShowPhone, before Show me: its mark, one line,
 * "Back to answer"). The conversation is kept all the while.
 */
export function RxBackBar({ label, onBack }: { label: string; onBack: () => void }) {
  const t = useReaderTheme();
  return (
    <View style={[styles.bar, { backgroundColor: t.sheet, borderColor: t.sheetBorder }]}>
      <RxMark size={28} tint={t.teal} onTint={t.onAccent} />
      <View style={styles.words}>
        <Text style={[styles.from, { color: t.muted }]}>From Rx’s answer</Text>
        <Text numberOfLines={1} style={[styles.label, { color: t.ink }]}>{label}</Text>
      </View>
      <Button variant="secondary" size="md" label="Back to answer" onPress={onBack} colors={readerQuietButtons(t)} style={styles.back} />
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 20, borderTopWidth: 1 },
  words: { flex: 1, minWidth: 0 },
  from: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line },
  label: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
  back: { flexGrow: 0 },
});
