import type { CoveringNote } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { RowChevron } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * A chapter with no note of its own that another chapter's note covers (`topic.alsoCovers`): its number and printed
 * name, aligned with the note titles as a run's chapters are, and "Covered in: <note>" in teal. It opens that note, so
 * the chapter reads as done, not as waiting.
 */
export function CoveredRow({ number, title, by, onPress }: { number: number; title: string; by: CoveringNote; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Chapter ${number}, ${title}. Covered in the note ${by.title}, chapter ${by.chapter}.`}
      accessibilityHint="Opens that note"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <Text style={styles.number}>{`Ch ${number}`}</Text>
      <View style={styles.words}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.line} numberOfLines={2}>{`Covered in: ${by.title}`}</Text>
      </View>
      <RowChevron />
    </Pressable>
  );
}

// Aligned with the note titles: the row's padding and the 24-point mark's room with its gap (as RunRow).
const INSET = space.lg + 24 + 14;

const styles = StyleSheet.create({
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, paddingLeft: INSET, paddingRight: space.lg },
  pressed: { opacity: 0.7 },
  number: { width: 44, alignSelf: 'flex-start', fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.caption.line, color: color.muted },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
  line: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, color: color.tealText },
});
