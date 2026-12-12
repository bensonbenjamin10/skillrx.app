import type { Library, LibraryNote } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { StateMark } from './StateMark';
import { continueLine } from './view';

/**
 * Continue reading (boards Library*): the unfinished note the doctor read in last, with the minutes left from their
 * saved place and where it sits in the book. One tap opens it there.
 */
export function ContinueCard({ note, library, onPress }: { note: LibraryNote; library: Library; onPress: () => void }) {
  const line = continueLine(note, library);
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={`Continue reading ${note.title}. ${line.replace(/ · /g, ', ')}.`} onPress={onPress} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
      <StateMark state="continue" />
      <View style={styles.words}>
        <Text style={styles.kicker}>Continue reading</Text>
        <Text style={styles.title}>{note.title}</Text>
        <Text style={styles.line}>{line}</Text>
      </View>
      <Text style={styles.chevron} aria-hidden accessibilityElementsHidden importantForAccessibility="no">›</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, padding: space.lg },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
  kicker: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.tealText },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  line: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  chevron: { fontFamily: font.ui, fontSize: type.title.size, color: color.muted },
});
