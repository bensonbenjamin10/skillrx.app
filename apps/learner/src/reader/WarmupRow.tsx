import { font, touchTarget, type } from '@skillrx/tokens';
import { RowChevron } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from './theme';

/** The warm-up offered in one row (board ReaderPhoneOpen), so the note's own text starts on the first screen. */
export function WarmupRow({ count, onOpen }: { count: number; onOpen: () => void }) {
  const t = useReaderTheme();
  return (
    <Pressable accessibilityRole="button" onPress={onOpen} style={({ pressed }) => [styles.row, { borderColor: t.track }, pressed && styles.pressed]}>
      <View style={styles.words}>
        <Text style={[styles.title, { color: t.ink }]}>{`Warm up with ${count} ${count === 1 ? 'question' : 'questions'}`}</Text>
        <Text style={[styles.hint, { color: t.muted }]}>Optional. Or just start reading.</Text>
      </View>
      <RowChevron />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: touchTarget + 20, marginTop: 6, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 12, borderTopWidth: 1, borderBottomWidth: 1 },
  words: { flex: 1 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line },
  hint: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  pressed: { opacity: 0.7 },
});
