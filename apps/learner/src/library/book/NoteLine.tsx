import type { LibraryNoteRow } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { RowChevron, useAppLayout } from '@skillrx/ui';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { PREVIEW_ID } from '../NotePreview';
import { StateMark } from '../StateMark';
import { inkCountLabel } from '../inkCounts';
import { useInkCount } from '../useInkCounts';
import { InkCountMark } from './InkCountMark';
import { ResetChip } from '../limit/ResetChip';
import { useRowLimit } from '../limit/LimitContext';
import { noteLabel, noteMetaRuns } from './show';

const web = Platform.OS === 'web';

/** Every note row is this tall at the default text size, so a long list never jumps (rule 1, as Medico's lesson rows). */
export const NOTE_ROW = 80;

/**
 * A note in a part (boards LibPart*, rule 1): its mark, its title on two lines at most, then ONE meta line ("Ch 128 ·
 * 11 min · 4 checks", the state's word first when it has one) with a quiet High yield tag beside it, hidden in the
 * High yield view itself (rule 7). One fixed height; a larger text size grows it. With the pen, a note she wrote in
 * shows a pen and how many parts carry her ink before the chevron (board PenAcrossApp, R1-173). At the daily limit the
 * chevron becomes a grey clock chip with the reset time (board Main, R1-179).
 */
export function NoteLine({ note, hideHighYield, onPress, selected }: { note: LibraryNoteRow; hideHighYield: boolean; onPress: () => void; selected?: boolean }) {
  const tag = note.highYield && !hideHighYield;
  const phone = useAppLayout().layoutClass === 'phone';
  // Beside the pane (two columns) a row chooses what the pane shows; the chosen row pressed again opens the note.
  const picks = selected !== undefined;
  const ink = useInkCount(note.slug);
  const label = ink ? `${noteLabel(note, tag)} ${inkCountLabel(ink)}.` : noteLabel(note, tag);
  // At the daily limit (R1-179, rule 2): a clock chip with the reset time in place of the chevron; a tap shows the limit.
  const until = useRowLimit(note.slug);
  // On a phone the chip takes the room of the checks count (design pass L1); a screen reader still hears it all.
  const meta = noteMetaRuns(note, tag && phone, !!until && phone);
  const hint = until && (!picks || selected) ? `Opens at ${until}. Shows today’s free minutes` : !picks ? 'Opens the note' : selected ? 'Chosen. Press again to open the note' : 'Shows this note beside the list';
  return (
    <Pressable
      accessibilityRole="button"
      // The reset time is in the label whenever the chip shows: the chip is hidden, and the web reads no hint (L6).
      accessibilityLabel={web && picks ? `${label}${until && !hint.startsWith('Opens') ? ` Opens at ${until}.` : ''} ${hint}.` : until && web ? `${label} Opens at ${until}.` : label}
      accessibilityHint={hint}
      accessibilityState={web ? undefined : { selected: !!selected }}
      {...(web && picks ? { 'aria-controls': PREVIEW_ID } : null)}
      {...(web && selected ? { 'aria-current': 'true' as const } : null)}
      onPress={onPress}
      style={({ pressed }) => [styles.row, picks && styles.edge, selected && styles.selected, pressed && styles.pressed]}
    >
      <StateMark state={note.state} />
      <View style={styles.words}>
        <Text style={styles.title} numberOfLines={2}>
          {note.title}
        </Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta} numberOfLines={1}>
            {meta.ch}
            {meta.word ? <Text style={meta.word === 'Read' ? null : styles.word}>{` · ${meta.word}`}</Text> : null}
            {meta.rest ? ` · ${meta.rest}` : null}
          </Text>
          {tag ? (
            <View style={styles.tag}>
              <Text style={styles.tagText}>High yield</Text>
            </View>
          ) : null}
        </View>
      </View>
      {ink ? <InkCountMark n={ink} /> : null}
      {until ? <ResetChip label={until} /> : <RowChevron />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: { minHeight: NOTE_ROW, flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: space.sm, paddingHorizontal: space.lg },
  // The chosen row: tinted, with a teal edge (rule 1, the approved Library's chosen row).
  edge: { marginHorizontal: space.sm, paddingHorizontal: space.lg - space.sm - 3, borderRadius: radius.md, borderLeftWidth: 3, borderLeftColor: 'transparent' },
  selected: { backgroundColor: color.tealTint, borderLeftColor: color.teal },
  pressed: { opacity: 0.7 },
  words: { flex: 1, gap: 2 },
  title: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line, color: color.ink },
  metaRow: { flexDirection: 'row', alignItems: 'center', gap: space.sm },
  meta: { flexShrink: 1, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  word: { fontFamily: font.uiSemibold, color: color.tealText },
  tag: { paddingHorizontal: 6, paddingVertical: 1, borderRadius: radius.xs, backgroundColor: color.frame },
  tagText: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
});
