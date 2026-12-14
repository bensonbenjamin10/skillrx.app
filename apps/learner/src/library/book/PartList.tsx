import type { LibraryNoteRow } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import type { ComponentRef, ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { NoteLine } from './NoteLine';
import type { PartItem } from './part';
import { RunRow } from './RunRow';
import { SectionHead } from './SectionHead';

interface Props {
  items: PartItem[];
  /** High yield is on: the rows drop their High yield tag (rule 7). */
  highYield: boolean;
  /** The runs of chapters opened ("List them"), by their first chapter. */
  opened: ReadonlySet<number>;
  onRun: (from: number) => void;
  onNote: (note: LibraryNoteRow) => void;
  onChapter: (chapter: number) => void;
  /** Each section head's node, for a jump from Sections. */
  /** Two columns: the note the pane shows (null: none yet). Undefined on one column, where a tap opens the note. */
  selected?: string | null;
  /** A filter is on: the compact head is taller. */
  filteredHead?: boolean;
  headRef?: (n: number) => (node: ComponentRef<typeof View> | null) => void;
}

/**
 * A part's list (boards LibPart*, LibStates): each section's head, then its notes in their own card; a chapter with two
 * or more notes heads them once; chapters with no note wait as one quiet line; sections a filter empties join one
 * line. The book's order throughout; sections never fold.
 */
export function PartList({ items, highYield, opened, onRun, onNote, onChapter, headRef, filteredHead, selected }: Props) {
  const out: ReactNode[] = [];
  let card: ReactNode[] = [];
  for (const item of items) {
    if (item.kind === 'section') out.push(<SectionHead key={item.key} ref={headRef?.(item.number)} filtered={filteredHead} number={item.number} title={item.title} line={item.line} />);
    else if (item.kind === 'empty')
      out.push(
        <Text key={item.key} style={styles.empty}>
          {item.text}
        </Text>,
      );
    else {
      const gap = card.length > 0 && (item.kind === 'run' || item.kind === 'chapter') ? <View key={`${item.key}-gap`} style={styles.gap} /> : null;
      if (gap) card.push(gap);
      if (item.kind === 'note') card.push(<NoteLine key={item.key} note={item.note} hideHighYield={highYield} onPress={() => onNote(item.note)} selected={selected === undefined ? undefined : selected === item.note.slug} />);
      else if (item.kind === 'chapter')
        card.push(
          <Text key={item.key} accessibilityRole="header" aria-level={3} style={styles.chapter}>
            {`Ch ${item.number} · ${item.title} · ${item.notes} notes`}
          </Text>,
        );
      else card.push(<RunRow key={item.key} from={item.from} to={item.to} chapters={item.chapters} open={opened.has(item.from)} onToggle={() => onRun(item.from)} onChapter={onChapter} />);
      if (item.place === 'last' || item.place === 'only') {
        out.push(
          <View key={`card-${item.key}`} style={styles.card}>
            {card}
          </View>,
        );
        card = [];
      }
    }
  }
  return <View>{out}</View>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, paddingVertical: space.xs, overflow: 'hidden' },
  gap: { height: space.xs },
  chapter: { paddingTop: space.md, paddingHorizontal: space.lg, paddingLeft: space.lg + 24 + 14, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  empty: { paddingVertical: space.md, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
