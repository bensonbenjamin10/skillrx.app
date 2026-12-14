import { color, font, space, type } from '@skillrx/tokens';
import { RowChevron, RxMark } from '@skillrx/ui';
import { Pressable, StyleSheet, Text } from 'react-native';

/**
 * Find's last row, "Ask Rx about “310”" (board LibFindWeb): Search opens with her words and Rx sums them up there, as a
 * tap on Search's own row would (D-76: a tap asks and counts one of the day's 30). Her words are cut past one line.
 */
export function AskRxRow({ words, onPress }: { words: string; onPress: () => void }) {
  const label = `Ask Rx about “${words}”`;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <RxMark size={28} />
      <Text style={styles.text} numberOfLines={1}>
        {label}
      </Text>
      <RowChevron />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingHorizontal: space.lg, paddingVertical: space.sm, marginTop: space.sm, borderTopWidth: 1, borderTopColor: color.border },
  pressed: { opacity: 0.7 },
  text: { flex: 1, fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.tealText },
});
