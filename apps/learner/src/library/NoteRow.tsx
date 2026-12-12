import type { LibraryNote } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { StateMark } from './StateMark';
import { chapterLine, rowLabel, statusLine } from './view';

const web = Platform.OS === 'web';

/** The preview pane's id on the web, so each row can say which region it controls. */
export const PREVIEW_ID = 'library-preview';

interface Props {
  note: LibraryNote;
  /** Two columns: the row whose preview is open beside the list. Undefined on one column, where a tap opens the note. */
  selected?: boolean;
  onPress: () => void;
}

// What pressing a row beside the pane does: the web has no hint, so its label carries it.
const HINT = { choose: 'Shows this note beside the list', open: 'Chosen. Press again to open the note' } as const;

/**
 * One note in the Library's list (boards Library*): its mark, title, where the doctor stands ("Today · about 12 min ·
 * 6 checks") and its chapter. On one column a tap opens the note; beside the preview pane it chooses what the pane
 * shows, and the chosen row is tinted with a teal edge; pressing the chosen row again opens the note, so a keyboard
 * never has to walk the rest of the list to reach the pane's button. A screen reader hears the row once, as one
 * sentence, with what pressing it will do.
 */
export function NoteRow({ note, selected, onPress }: Props) {
  const s = statusLine(note);
  const picks = selected !== undefined;
  const hint = picks ? (selected ? HINT.open : HINT.choose) : 'Opens the note';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={web && picks ? `${rowLabel(note)} ${hint}.` : rowLabel(note)}
      accessibilityHint={hint}
      accessibilityState={web ? undefined : { selected: !!selected }}
      {...(web && picks ? { 'aria-controls': PREVIEW_ID } : null)}
      {...(web && selected ? { 'aria-current': 'true' as const } : null)}
      onPress={onPress}
      style={({ pressed }) => [styles.row, selected && styles.selected, pressed && styles.pressed]}
    >
      <StateMark state={note.state} />
      <View style={styles.words}>
        <Text style={styles.title}>{note.title}</Text>
        <Text style={styles.status}>
          {s.lead ? <Text style={styles.lead}>{s.lead}</Text> : null}
          {s.lead ? ' · ' : ''}
          {s.rest}
        </Text>
        <Text style={styles.chapter}>{chapterLine(note)}</Text>
      </View>
      {picks ? null : <Text style={styles.chevron} aria-hidden accessibilityElementsHidden importantForAccessibility="no">›</Text>}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: space.sm, paddingHorizontal: space.md, borderRadius: radius.md, borderLeftWidth: 3, borderLeftColor: 'transparent' },
  selected: { backgroundColor: color.tealTint, borderLeftColor: color.teal },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  status: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  lead: { fontFamily: font.uiSemibold, color: color.tealText },
  chapter: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  chevron: { fontFamily: font.ui, fontSize: type.title.size, color: color.muted },
});
