import { color, font, numerals, space, touchTarget, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { Part } from './model';

/** A part of the book: how much of it is read, in words and as a bar. Opens it in the Library. */
export function PartRow({ part, onPress }: { part: Part; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`${part.title}, ${part.read} of ${part.total} read`} accessibilityHint="Opens it in the Library" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={styles.words}>
        <Text style={styles.name}>{part.title}</Text>
        <Text style={styles.count}>{`${part.read} of ${part.total}`}</Text>
      </View>
      <View style={styles.bar}>
        {/* A part begun always shows a little of itself. */}
        {part.read ? <View style={[styles.fill, { width: `${Math.max(3, (part.read / part.total) * 100)}%` }]} /> : null}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: touchTarget + 4, justifyContent: 'center', gap: 6, paddingVertical: space.sm },
  pressed: { opacity: 0.7 },
  words: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', gap: space.md },
  name: { flex: 1, fontFamily: font.uiMedium, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  count: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
  bar: { height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: color.line },
  fill: { height: 8, borderRadius: 4, backgroundColor: color.teal },
});
