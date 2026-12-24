import type { LibraryCounts } from '@skillrx/contracts';
import { color, font, numerals, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

/** Over the parts beside the notes (boards LibraryUpright, LibrarySide): the book, and how much of it is read. */
export function PartsHead({ book, counts, gutter }: { book: string | null; counts: LibraryCounts | null; gutter: number }) {
  return (
    <View style={[styles.row, { paddingHorizontal: gutter }]}>
      <Text accessibilityRole="header" aria-level={2} style={styles.book}>{book ?? ' '}</Text>
      {counts ? <Text style={styles.count}>{`${counts.read} of ${counts.notes} read`}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8, paddingTop: 20, paddingBottom: 10 },
  book: { flexGrow: 1, fontFamily: font.heading, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  count: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
});
