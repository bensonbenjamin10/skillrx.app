import type { Library } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { NoteRow } from './NoteRow';
import { partCount } from './view';

interface Props {
  library: Library;
  /** Two columns: the note whose preview is open. Undefined on one column. */
  selected?: string | null;
  onNote: (slug: string) => void;
}

/**
 * The book's live notes by part, in book order (boards Library*): each part's name with how many of its notes are
 * read, then its notes. Chapters whose part is not set yet come last, under no heading. The last line says why the
 * book looks short.
 */
export function PartList({ library, selected, onNote }: Props) {
  return (
    <View style={styles.card}>
      {library.parts.map((p, i) => (
        <View key={p.title ?? ''} style={[styles.part, i > 0 && styles.rule]}>
          {p.title ? (
            <Text accessibilityRole="header" aria-level={2} style={styles.head}>
              {p.title}
              <Text style={styles.count}>{` · ${partCount(p)}`}</Text>
            </Text>
          ) : null}
          {p.notes.map((n) => (
            <NoteRow key={n.slug} note={n} selected={selected === undefined ? undefined : n.slug === selected} onPress={() => onNote(n.slug)} />
          ))}
        </View>
      ))}
      <Text style={[styles.more, styles.rule]}>More chapters arrive as their notes are reviewed.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, paddingVertical: space.sm, paddingHorizontal: space.sm },
  part: { paddingVertical: space.sm, gap: 2 },
  rule: { borderTopWidth: 1, borderTopColor: color.skeleton },
  head: { paddingHorizontal: space.md, paddingVertical: space.xs, fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  count: { fontFamily: font.ui, color: color.muted },
  more: { paddingHorizontal: space.md, paddingTop: space.md, paddingBottom: space.sm, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
