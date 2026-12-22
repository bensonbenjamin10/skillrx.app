import type { CoveringNote } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { RowChevron } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';

/**
 * A chapter with no note of its own that another chapter's note covers (`topic.alsoCovers`): its number and printed
 * name, and "Covered in: <note>". It opens that note. As quiet as
 * the chapters with none: the notes themselves lead the list.
 */
export function CoveredRow({ number, title, by, onPress, gutter = 20 }: { number: number; title: string; by: CoveringNote; onPress: () => void; gutter?: number }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Chapter ${number}, ${title}. Covered in the note ${by.title}, chapter ${by.chapter}.`}
      accessibilityHint="Opens that note"
      onPress={onPress}
      style={({ pressed }) => [styles.row, { paddingHorizontal: gutter }, pressed && styles.pressed]}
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

const styles = StyleSheet.create({
  row: { minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.md, borderBottomWidth: 1, borderBottomColor: color.line },
  pressed: { opacity: 0.7 },
  number: { width: 50, alignSelf: 'flex-start', fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.caption.line, color: color.muted },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
