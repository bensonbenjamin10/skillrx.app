import type { SectionNote } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { boxPad } from '../blocks/boxEdge';
import { useReaderTheme } from '../theme';
import { EARLIER } from './noteRows';

interface Props {
  notes: readonly SectionNote[] | undefined;
  /** After a block (the end of its section): space above it. At the note's head the head's own gap does. */
  spaced?: boolean;
}

/**
 * The doctor's typed notes in the reading column (board PenStates, "A typed note sits beside its section"; R1-158): a
 * card with a grey rule at its left, "Your note" small above her words, at the end of its section. It stays with its
 * section, not with a line. Read by a screen reader as one thing: "Your note: <her words>". On a phone it runs from
 * margin to margin, into the mark lane, with its words on the note's line, as a trap's box does (`boxEdge`, board
 * ReaderLayout rule 1). Its words cannot be selected: a highlight's selection over the note never takes them in.
 */
export function SectionNoteCard({ notes, spaced }: Props) {
  const t = useReaderTheme();
  const lane = useReaderLayout().markLane;
  if (!notes?.length) return null;
  const left = boxPad(lane, styles.card.borderLeftWidth);
  const edge = left === undefined ? null : { marginLeft: -lane, paddingLeft: left, paddingRight: boxPad(lane) };
  return (
    <View style={[styles.list, spaced && styles.spaced]}>
      {notes.map((n) => {
        const label = n.fits ? 'Your note' : `Your note · ${EARLIER}`;
        return (
          <View key={n.id} accessible accessibilityLabel={`${label}: ${n.text}`} style={[styles.card, edge, { backgroundColor: t.surface, borderLeftColor: t.control }]}>
            <Text selectable={false} style={[styles.label, { color: t.muted }]}>
              {label}
            </Text>
            <Text selectable={false} style={[styles.text, { color: t.ink }]}>
              {n.text}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 12 },
  spaced: { marginTop: 16 },
  card: { userSelect: 'none', borderLeftWidth: 3, borderRadius: radius.md, paddingVertical: 12, paddingHorizontal: 14, gap: 4 },
  label: { fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line },
  text: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
});
