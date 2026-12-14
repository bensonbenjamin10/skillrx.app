import type { LibraryPart } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { RowChevron, Sheet } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StateMark } from '../StateMark';
import { chapterKicker, nearestLine } from './show';

type Chapter = Pick<LibraryPart['chapters'][number], 'number' | 'title' | 'pages' | 'section' | 'nearest'>;

/**
 * A chapter with no note yet, opened (board LibChapterPhone, rule 4: no dead ends): where it sits in the book, its
 * printed name, that its note is on the way, and the nearest note to read meanwhile. Searching the notes joins it once
 * the app has its Search; "Show it in Part n" only from Find, which reaches it from outside the part.
 */
export function ChapterSheet({ part, chapter, onClose, onNote, onShowInPart }: { part: number; chapter: Chapter | null; onClose: () => void; onNote: (slug: string) => void; onShowInPart?: () => void }) {
  const n = chapter?.nearest ?? null;
  return (
    <Sheet open={!!chapter} onClose={onClose} accessibilityLabel={chapter ? `Chapter ${chapter.number}, ${chapter.title}` : 'Chapter'}>
      {chapter ? (
        <View style={styles.root}>
          <Text style={styles.kicker}>{chapterKicker(part, chapter)}</Text>
          <Text accessibilityRole="header" style={styles.title}>
            {chapter.title}
          </Text>
          <Text style={styles.body}>No note for this chapter yet. Notes appear as soon as a doctor has reviewed them.</Text>
          {n ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Nearest note: ${n.title}. ${nearestLine(chapter.number, n).replace(/ · /g, ', ')}.`}
              onPress={() => onNote(n.slug)}
              style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            >
              <StateMark state="new" />
              <View style={styles.words}>
                <Text style={styles.rowTitle}>{`Nearest note: ${n.title}`}</Text>
                <Text style={styles.rowLine}>{nearestLine(chapter.number, n)}</Text>
              </View>
              <RowChevron />
            </Pressable>
          ) : null}
          {onShowInPart && part > 0 ? (
            <Pressable accessibilityRole="button" accessibilityLabel={`Show it in Part ${part}${chapter.section !== null ? `, where it sits in section ${chapter.section}` : ''}`} onPress={onShowInPart} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
              <View style={styles.list} aria-hidden>
                {[0, 1, 2].map((i) => (
                  <View key={i} style={styles.listLine} />
                ))}
              </View>
              <View style={styles.words}>
                <Text style={styles.rowTitle}>{`Show it in Part ${part}`}</Text>
                <Text style={styles.rowLine}>{chapter.section !== null ? `Where it sits in Section ${chapter.section}` : 'Where it sits in the part'}</Text>
              </View>
              <RowChevron />
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </Sheet>
  );
}

const styles = StyleSheet.create({
  root: { gap: space.sm, paddingBottom: space.lg },
  kicker: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, paddingRight: 40 },
  title: { fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, color: color.ink },
  body: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted, marginBottom: space.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 64, padding: space.lg, borderWidth: 1, borderColor: color.border, borderRadius: radius.card, backgroundColor: color.surface },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
  rowTitle: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  list: { width: 24, gap: 3, alignItems: 'flex-end' },
  listLine: { width: 16, height: 2, borderRadius: 1, backgroundColor: color.tealText },
  rowLine: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
