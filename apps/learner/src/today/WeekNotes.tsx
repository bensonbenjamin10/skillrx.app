import type { WeekNote } from '@skillrx/contracts';
import { color, font, numerals, space, type } from '@skillrx/tokens';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { titleParts } from './week';

interface Props {
  /** "Later today", "Tomorrow", "Saturday". */
  head: string;
  /** Today's own notes: the heading is ink. */
  now?: boolean;
  notes: readonly WeekNote[];
  /** They are read: each says so in place of its minutes. */
  read?: boolean;
  /** Said where the day holds no note. */
  none?: string | null;
  onOpen: (slug: string) => void;
}

/**
 * One day of the week card (ADR-0036): its name and its notes, each a row that opens the note. A title is cut at its
 * colon, the rest on one line under it, and the minutes at the right.
 */
export function WeekNotes({ head, now = false, notes, read = false, none, onOpen }: Props) {
  return (
    <View>
      <Text accessibilityRole="header" aria-level={3} style={[styles.head, now && styles.headNow]}>{head}</Text>
      {notes.map((n) => {
        const { title, sub } = titleParts(n.title);
        return (
          <Pressable key={n.slug} accessibilityRole="button" accessibilityLabel={read ? `${n.title}, read` : `${n.title}, about ${n.minutes} min`} accessibilityHint="Opens the note" onPress={() => onOpen(n.slug)} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
            <View style={styles.words}>
              <Text style={styles.title}>{title}</Text>
              {sub ? <Text style={styles.sub} numberOfLines={1}>{sub}</Text> : null}
            </View>
            <Text style={styles.minutes}>{read ? 'Read' : `${n.minutes} min`}</Text>
          </Pressable>
        );
      })}
      {none ? <Text style={styles.none}>{none}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  head: { paddingTop: 14, paddingBottom: 6, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.textSecondary },
  headNow: { color: color.ink },
  row: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: space.md, paddingVertical: 7, borderTopWidth: 1, borderTopColor: color.border },
  pressed: { opacity: 0.7 },
  words: { flex: 1, minWidth: 0 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  sub: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  none: { paddingVertical: 14, borderTopWidth: 1, borderTopColor: color.border, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.textSecondary },
  minutes: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
});
