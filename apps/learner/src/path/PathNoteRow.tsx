import type { PathNote } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StateMark } from '../library/StateMark';
import { statusLine } from '../library/view';
import { noteLabel } from './view';

/**
 * One note of this week on the Path (boards Path*): its mark, its title and where the doctor stands, in the Library's
 * words ("Today · about 12 min · 6 checks", "Continue · 7 min left"). A tap opens the note. A screen reader hears the
 * row once, as one sentence.
 */
export function PathNoteRow({ note, onPress }: { note: PathNote; onPress: () => void }) {
  const s = statusLine(note, false);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={noteLabel(note)} accessibilityHint="Opens the note" onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <StateMark state={note.state} />
      <View style={styles.words}>
        <Text style={styles.title}>{note.title}</Text>
        <Text style={styles.status}>
          {s.lead ? <Text style={styles.lead}>{s.lead}</Text> : null}
          {s.lead ? ' · ' : ''}
          {s.rest}
        </Text>
      </View>
      <Text style={styles.chevron} aria-hidden accessibilityElementsHidden importantForAccessibility="no">›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  // The row's edge sits left of its mark, so the marks line up with the week's words above them.
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: space.sm, paddingRight: space.sm, paddingLeft: space.sm, marginLeft: -space.sm, borderRadius: radius.md },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  status: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  lead: { fontFamily: font.uiSemibold, color: color.tealText },
  chevron: { fontFamily: font.ui, fontSize: type.lead.size, color: color.control },
});
