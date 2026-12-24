import { color, font, space, type } from '@skillrx/tokens';
import { RowChevron } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { runLine } from './part';

interface Chapter {
  number: number;
  title: string;
}

/**
 * Chapters with no note yet, joined into one quiet row of the list (LibStates
 * rule 2): "Ch 120–121 · no notes yet" and "List them"; opened, each chapter is its own row that opens its chapter's
 * card, so none is a dead end (rule 4). A lone chapter shows its title and opens its card at once.
 */
export function RunRow({ from, to, chapters, open, onToggle, onChapter, gutter = 20 }: { from: number; to: number; chapters: Chapter[]; open: boolean; onToggle: () => void; onChapter: (n: number) => void; gutter?: number }) {
  if (from === to && chapters[0]) return <ChapterRow chapter={chapters[0]} onPress={() => onChapter(chapters[0]!.number)} gutter={gutter} alone />;
  return (
    <View>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        accessibilityLabel={`Chapters ${from} to ${to}, no notes yet. ${open ? 'Hide them' : 'List them'}.`}
        onPress={onToggle}
        style={({ pressed }) => [styles.run, { paddingHorizontal: gutter }, pressed && styles.pressed]}
      >
        <Text style={styles.line}>{runLine({ from, to, chapters })}</Text>
        <View style={styles.toggle}>
          <Text style={styles.action}>{open ? 'Hide' : 'List them'}</Text>
          <View style={[styles.caret, open ? styles.up : styles.down]} />
        </View>
      </Pressable>
      {open ? chapters.map((c) => <ChapterRow key={c.number} chapter={c} onPress={() => onChapter(c.number)} gutter={gutter} />) : null}
    </View>
  );
}

function ChapterRow({ chapter, onPress, gutter, alone }: { chapter: Chapter; onPress: () => void; gutter: number; alone?: boolean }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Chapter ${chapter.number}, ${chapter.title}. No note yet.`}
      accessibilityHint="Shows the nearest note"
      onPress={onPress}
      style={({ pressed }) => [styles.chapter, { paddingHorizontal: gutter }, pressed && styles.pressed]}
    >
      <Text style={styles.number}>{`Ch ${chapter.number}`}</Text>
      <Text style={[styles.title, alone && styles.alone]} numberOfLines={2}>
        {chapter.title}
      </Text>
      <RowChevron />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  run: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: color.line },
  pressed: { opacity: 0.7 },
  line: { flexShrink: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  // A turned corner in teal, as the row chevron is drawn (the app has no icon font).
  caret: { width: 7, height: 7, borderRightWidth: 1.6, borderBottomWidth: 1.6, borderColor: color.tealText },
  down: { marginTop: -4, transform: [{ rotate: '45deg' }] },
  up: { marginTop: 4, transform: [{ rotate: '-135deg' }] },
  action: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.tealText },
  chapter: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: space.sm, borderBottomWidth: 1, borderBottomColor: color.line },
  number: { width: 50, fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  title: { flex: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
  alone: { color: color.muted },
});
