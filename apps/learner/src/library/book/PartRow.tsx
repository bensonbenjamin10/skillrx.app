import type { LibraryCounts } from '@skillrx/contracts';
import { color, font, numerals, space, type } from '@skillrx/tokens';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { partSpoken, partTally, type Show } from './show';

const web = Platform.OS === 'web';

/**
 * One of the book's parts (boards Main, LibraryUpright, LibrarySide): its number, the book's own name and its count at the
 * right, teal once a note is read, with "Today" on the part her Path is in. Edge to edge: a rule closes the row inside
 * its gutter. Beside the notes (`chosen` set) the open part stands on white, in bold.
 */
export function PartRow({ number, title, counts, show, today, gutter = 20, chosen, onPress }: { number: number; title: string; counts: LibraryCounts; show: Show; today: boolean; gutter?: number; chosen?: boolean; onPress: () => void }) {
  const tally = partTally(counts, show);
  const pane = chosen !== undefined;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${number > 0 ? `Part ${number}, ` : ''}${title}. ${partSpoken(counts, show)}${today ? '. Today’s topic is here' : ''}.`}
      accessibilityState={pane && !web ? { selected: chosen } : undefined}
      {...(web && chosen ? { 'aria-current': 'true' as const } : null)}
      onPress={onPress}
      style={({ pressed }) => [{ paddingHorizontal: gutter }, chosen && styles.chosen, pressed && styles.pressed]}
    >
      <View style={[styles.row, pane && styles.paneRow]}>
        <Text style={[styles.number, pane && styles.paneNumber, chosen && styles.teal]}>{number > 0 ? number : '–'}</Text>
        <Text style={[styles.title, pane && styles.paneTitle, chosen && styles.bold]}>{title}</Text>
        {today && !chosen ? <Text style={styles.today}>Today</Text> : null}
        <Text style={[styles.count, tally.begun && styles.begun]}>{tally.text}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: color.line },
  paneRow: { paddingVertical: space.md },
  chosen: { backgroundColor: color.surface },
  pressed: { opacity: 0.7 },
  number: { width: 32, fontFamily: font.uiMedium, fontSize: type.label.size, lineHeight: type.body.line, color: color.muted, ...numerals },
  paneNumber: { width: 28, lineHeight: type.label.line },
  teal: { color: color.tealText },
  title: { flex: 1, fontFamily: font.uiMedium, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  paneTitle: { fontSize: type.label.size, lineHeight: type.label.line },
  bold: { fontFamily: font.uiSemibold },
  today: { marginLeft: space.md, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.body.line, color: color.ink },
  count: { marginLeft: space.md, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.body.line, color: color.muted, ...numerals },
  begun: { fontFamily: font.uiSemibold, color: color.tealText },
});
