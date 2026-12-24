import type { LibraryNoteRow } from '@skillrx/contracts';
import { color, font, numerals, space, type } from '@skillrx/tokens';
import { memo, type ComponentRef, type RefObject } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { ClockGlyph } from '../../meter/ClockGlyph';
import { inkCountLabel } from '../inkCounts';
import { useRowLimit } from '../limit/LimitContext';
import { useInkCount } from '../useInkCounts';
import { InkCountMark } from './InkCountMark';
import { OPEN_PAGE_ID } from './openPage';
import { noteLabel, rowWords } from './show';
import { Tick } from './Tick';

const web = Platform.OS === 'web';

/**
 * A note in a part (boards PartPhone, PartPhoneShort, LibraryUpright, LibrarySide): its topic in bold and what it covers
 * under it, with one thing at the right: its length; what is left, in teal with a dot, and where she stopped; a tick
 * once it is read, when the row goes quiet. "Today" marks the note her Path has for today. At the daily limit the right
 * side is a clock and the reset time (board LibraryPhoneLimit), never amber. With the pen, a note she wrote in shows how
 * many parts carry her ink. Beside the open note (`selected` set) a tap shows it there; pressed again, it opens.
 */
export const NoteLine = memo(function NoteLine({ note, onPress, selected, rowRef, gutter = 20 }: { rowRef?: RefObject<ComponentRef<typeof View> | null>; note: LibraryNoteRow; onPress: (note: LibraryNoteRow) => void; selected?: boolean; gutter?: number }) {
  const w = rowWords(note);
  const picks = selected !== undefined;
  const read = note.state === 'read';
  const begun = !read && note.minutesLeft !== null;
  const ink = useInkCount(note.slug);
  const until = useRowLimit(note.slug);
  const label = `${noteLabel(note)}${ink ? ` ${inkCountLabel(ink)}.` : ''}${until ? ` Opens at ${until}.` : ''}`;
  const hint = until && (!picks || selected) ? 'Shows today’s free minutes' : !picks ? 'Opens the note' : selected ? 'Chosen. Press again to open the note' : 'Shows this note beside the list';
  return (
    <Pressable
      ref={rowRef}
      accessibilityRole="button"
      accessibilityLabel={web && picks ? `${label} ${hint}.` : label}
      accessibilityHint={hint}
      accessibilityState={web || !picks ? undefined : { selected }}
      {...(web && picks ? { 'aria-controls': OPEN_PAGE_ID } : null)}
      {...(web && selected ? { 'aria-current': 'true' as const } : null)}
      onPress={() => onPress(note)}
      style={({ pressed }) => [styles.row, { paddingHorizontal: gutter }, selected && styles.selected, pressed && styles.pressed]}
    >
      <View style={styles.words}>
        <Text style={[styles.title, picks && styles.paneTitle, read && styles.quiet]}>{w.name}</Text>
        {w.under ? <Text style={styles.under}>{w.under}</Text> : null}
      </View>
      <View style={styles.right}>
        {ink ? <InkCountMark n={ink} /> : null}
        {until ? (
          <>
            <ClockGlyph color={color.muted} />
            <Text style={styles.time}>{until}</Text>
          </>
        ) : read ? (
          <Tick />
        ) : (
          <>
            {w.today ? <Text style={styles.today}>Today</Text> : begun ? <View style={styles.dot} /> : null}
            <Text style={[styles.time, begun && styles.left]}>{w.time}</Text>
          </>
        )}
      </View>
    </Pressable>
  );
});

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: space.md, paddingVertical: 13, borderBottomWidth: 1, borderBottomColor: color.line },
  selected: { backgroundColor: color.page },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line, color: color.ink },
  paneTitle: { fontSize: type.body.size, lineHeight: type.body.line },
  quiet: { fontFamily: font.uiMedium, color: color.textSecondary },
  under: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  right: { minHeight: type.lead.line, flexDirection: 'row', alignItems: 'center', gap: 7 },
  time: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
  left: { fontFamily: font.uiSemibold, color: color.tealText },
  today: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: color.teal },
});
