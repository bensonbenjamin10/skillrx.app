import type { LibraryNoteRow } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { RowChevron } from '@skillrx/ui';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StateMark } from '../StateMark';
import { noteLabel, noteMeta } from './show';

/** Every note row is this tall at the default text size, so a long list never jumps (rule 1, as Medico's lesson rows). */
export const NOTE_ROW = 80;

/**
 * A note in a part (boards LibPart*, rule 1): its mark, its title on two lines at most, then ONE meta line ("Ch 128 ·
 * 11 min · 4 checks", the state's word first when it has one) with a quiet High yield tag beside it, hidden in the
 * High yield view itself (rule 7). One fixed height; a larger text size grows it.
 */
export function NoteLine({ note, hideHighYield, onPress }: { note: LibraryNoteRow; hideHighYield: boolean; onPress: () => void }) {
  const tag = note.highYield && !hideHighYield;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={noteLabel(note, tag)} accessibilityHint="Opens the note" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <StateMark state={note.state} />
      <View style={styles.words}>
        <Text style={styles.title} numberOfLines={2}>
          {note.title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta} numberOfLines={1}>
            {noteMeta(note)}
          </Text>
          {tag ? (
            <View style={styles.tag}>
              <Text style={styles.tagText}>High yield</Text>
            </View>
          ) : null}
        </View>
      </View>
      <RowChevron />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: NOTE_ROW, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: space.sm, paddingHorizontal: space.lg },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  meta: { flexShrink: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  tag: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: radius.xs, backgroundColor: color.frame },
  tagText: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
});
