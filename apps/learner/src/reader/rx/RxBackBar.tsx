import { font, type } from '@skillrx/tokens';
import { Button, RxMark } from '@skillrx/ui';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { readerQuietButtons, useReaderTheme } from '../theme';
import { RX_STRIP_ID } from './showMe';

/** On the web the bar can be given the keyboard by script (after a walk ends), with no ring for it. */
const HOLD = Platform.OS === 'web' ? ({ nativeID: RX_STRIP_ID, tabIndex: -1 } as object) : null;

/** What the bar names: a place Rx's answer sent the doctor to, or (after a walk has ended) the question the answer is to. */
export interface Aside {
  kicker: 'From Rx’s answer' | 'You asked';
  label: string;
}

/**
 * On a phone a source chip takes the doctor to that section and the sheet steps aside; this bar, docked under the note,
 * says where they are and brings the answer back (the strip of board Rx2ShowPhone without a walk: its mark, the words,
 * "Back to answer"). After "Show me" has ended it names the question "Back to answer" goes back to. The conversation is
 * kept all the while.
 */
export function RxBackBar({ aside, onBack }: { aside: Aside; onBack: () => void }) {
  const t = useReaderTheme();
  return (
    <View {...HOLD} style={[styles.bar, HOLD ? styles.noRing : null, { backgroundColor: t.sheet, borderColor: t.sheetBorder }]}>
      <RxMark size={28} tint={t.teal} onTint={t.onAccent} />
      <View style={styles.words}>
        <Text style={[styles.from, { color: t.muted }]}>{aside.kicker}</Text>
        <Text numberOfLines={2} style={[styles.label, { color: t.ink }]}>{aside.label}</Text>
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
  noRing: { outlineStyle: 'none' } as object,
});
