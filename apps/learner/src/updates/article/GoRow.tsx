import { font, readerTheme, type, updateType } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../Icon';

const t = readerTheme.paper;

/** A row of a card that opens something: its name, a quiet line, and a chevron. */
export function GoRow({ title, line, onPress }: { title: string; line: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="link" accessibilityLabel={`${title}. ${line}`} onPress={onPress} style={({ pressed, hovered }: { pressed: boolean; hovered?: boolean }) => [styles.row, (pressed || hovered) && styles.lit]}>
      <View style={styles.words}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.line}>{line}</Text>
      </View>
      <Icon name="go" size={18} tint={t.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderTopWidth: 1, borderTopColor: t.border },
  lit: { backgroundColor: t.page },
  words: { flex: 1, minWidth: 0 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: 22, color: t.ink },
  line: { fontFamily: font.ui, fontSize: updateType.meta.size, lineHeight: 19, color: t.muted },
});
