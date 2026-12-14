import { color, font, radius, space, type } from '@skillrx/tokens';
import { RowChevron, useAppLayout } from '@skillrx/ui';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { PREVIEW_ID } from '../NotePreview';
import { StateMark } from '../StateMark';
import type { FindRow } from './findView';
import { Marked } from './Marked';

const web = Platform.OS === 'web';

/**
 * One of Find's rows (boards LibFind*): a note (its mark, its title or the alias or chapter name that matched, one
 * line, High yield), a chapter with no note yet (a dashed ring, "no note yet"), or a section (its number in teal).
 * Parts are drawn as Home's part rows by the card.
 */
export function FindRowView({ row, lit, onPress }: { row: Exclude<FindRow, { kind: 'part' }>; lit?: boolean; onPress: () => void }) {
  // A phone's meta line is the short one, so it never wraps (design pass M1).
  const phone = useAppLayout().layoutClass === 'phone';
  if (row.kind === 'section')
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={`Section ${row.number}, ${row.title}. ${row.line.replace(/ · /g, ', ')}.`} onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <Text style={styles.secNumber}>{row.number}</Text>
        <View style={styles.words}>
          <Marked text={row.title} marks={row.marks} style={styles.title} numberOfLines={2} />
          <Text style={styles.line}>{row.line}</Text>
        </View>
        <RowChevron />
      </Pressable>
    );
  if (row.kind === 'chapter')
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={`Chapter ${row.number}, ${row.title}. No note yet. ${row.line.replace(/ · /g, ', ')}.`} onPress={onPress} style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
        <View style={styles.dashed} />
        <View style={styles.words}>
          <Marked text={row.title} marks={row.marks} style={styles.quiet} numberOfLines={2} />
          <Text style={styles.line}>{phone ? row.short : row.line}</Text>
        </View>
        <RowChevron />
      </Pressable>
    );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${row.title}.${row.also ? ` ${row.also.text}.` : ''} ${row.line.replace(/ · /g, ', ')}${row.highYield ? ', high yield' : ''}.`}
      onPress={onPress}
      accessibilityHint={lit ? 'Chosen. Press again to open the note' : undefined}
      {...(web && lit ? { 'aria-controls': PREVIEW_ID } : null)}
      {...(web && lit ? { 'aria-current': 'true' as const } : null)}
      style={({ pressed }) => [styles.row, lit && styles.lit, pressed && styles.pressed]}
    >
      <StateMark state={row.state} />
      <View style={styles.words}>
        <Marked text={row.title} marks={row.marks} style={styles.title} numberOfLines={2} />
        {row.also ? <Marked text={row.also.text} marks={row.also.marks} style={styles.also} numberOfLines={1} /> : null}
        <View style={styles.metaRow}>
          <Text style={styles.line}>{phone ? row.short : row.line}</Text>
          {row.highYield ? (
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
  row: { minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: space.sm, paddingHorizontal: space.lg },
  pressed: { opacity: 0.7 },
  // Previewed beside the results (board LibFindWeb): a teal wash and a teal rule at its left edge.
  // Lit, the row sits inset in its card with its own corners (board LibFindWeb, design L8); the inset and the rule come
  // out of its padding, so the words do not move.
  lit: { marginHorizontal: space.sm, backgroundColor: color.tealTint, borderLeftWidth: 3, borderLeftColor: color.teal, borderRadius: radius.md, paddingLeft: space.lg - space.sm - 3, paddingRight: space.lg - space.sm },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  quiet: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
  also: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
  line: { flexShrink: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  // Find's rows are not one fixed height: the tag goes under the line rather than cut it.
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.sm, rowGap: 2 },
  tag: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: radius.xs, backgroundColor: color.frame },
  tagText: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  secNumber: { width: 24, textAlign: 'center', fontFamily: font.heading, fontSize: type.label.size, color: color.tealText },
  dashed: { width: 24, height: 24, borderRadius: 12, borderWidth: 1.5, borderStyle: 'dashed', borderColor: color.control },
});
