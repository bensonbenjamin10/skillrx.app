import { color, font, numerals, space, type } from '@skillrx/tokens';
import { useLibraryLayout } from '@skillrx/ui';
import { forwardRef, type ComponentRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';

/**
 * A section's head (boards PartPhone, LibraryUpright): the book's own name, a step under the part's and a step over the
 * notes', with its count at the right, and the rule its rows hang from. A heading for a screen reader, which hears the
 * section's number too.
 */
export const SectionHead = forwardRef<ComponentRef<typeof View>, { number: number; title: string; line: string; gutter?: number }>(function SectionHead({ number, title, line, gutter = 20 }, ref) {
  const beside = useLibraryLayout().panes > 1;
  return (
    <View ref={ref} style={[styles.head, { paddingHorizontal: gutter }]} accessible accessibilityRole="header" aria-level={2} accessibilityLabel={`Section ${number}, ${title}. ${line}.`}>
      <Text style={[styles.title, beside && styles.beside]}>{title}</Text>
      <Text style={styles.count}>{line}</Text>
    </View>
  );
});

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'baseline', gap: space.md, paddingTop: space.lg, paddingBottom: space.sm, borderBottomWidth: 1, borderBottomColor: color.line },
  title: { flex: 1, fontFamily: font.heading, fontSize: type.headline.size, lineHeight: type.headline.line, letterSpacing: -0.2, color: color.ink },
  // Beside the parts, the part's own name is a step smaller, and so is this.
  beside: { fontSize: type.lead.size, lineHeight: type.lead.line },
  count: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
});
