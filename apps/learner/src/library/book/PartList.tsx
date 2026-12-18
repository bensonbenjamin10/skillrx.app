import type { LibraryNoteRow } from '@skillrx/contracts';
import { color, font, radius, space, type } from '@skillrx/tokens';
import { useEffect, useState, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { CoveredRow } from './CoveredRow';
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
  /** A covered chapter's row: open the note that covers it, by slug. */
  onCovered: (slug: string) => void;
  /** Two columns: the note the pane shows (null: none yet). Undefined on one column, where a tap opens the note. */
  selected?: string | null;
  /** Where a section's head is held from the top of the scroller (the web; under the compact head). */
  stick?: number;
  /** The list's layout changed: its heads are measured again. */
  onLayout?: () => void;
  /** Each section head's node, for a jump from Sections. */
  headRef?: (n: number) => (node: ComponentRef<typeof View> | null) => void;
}

/**
 * A part's list (boards LibPart*, LibStates): each section's head, then its notes in their own card; a chapter with two
 * or more notes heads them once; a chapter another note covers opens that note; chapters with no note wait as one quiet line; sections a filter empties join one
 * line. The book's order throughout; sections never fold. The first rows are drawn at once and the rest a frame later,
 * so a part of 117 chapters opens without waiting for its last row.
 */
const FIRST = 40;

export function PartList({ items, highYield, opened, onRun, onNote, onChapter, onCovered, headRef, stick, selected, onLayout }: Props) {
  const [all, setAll] = useState(items.length <= FIRST);
  useEffect(() => {
    if (all) return;
    const t = setTimeout(() => setAll(true), 0);
    return () => clearTimeout(t);
  }, [all]);
  // Each section in its own block, so its head is held only while its own rows pass (the web's sticky heads).
  const out: ReactNode[] = [];
  let block: ReactNode[] = out;
  let blockKey: string | null = null;
  const close = () => {
    if (blockKey !== null) out.push(<View key={`block-${blockKey}`}>{block}</View>);
    block = out;
    blockKey = null;
  };
  let card: ReactNode[] = [];
  const shown = all ? items : items.slice(0, FIRST);
  for (const [i, item] of shown.entries()) {
    const cut = i === shown.length - 1 && item.kind !== 'section' && item.kind !== 'empty' ? { ...item, place: 'last' as const } : item;
    if (item.kind === 'section') {
      close();
      blockKey = item.key;
      block = [];
      block.push(<SectionHead key={item.key} ref={headRef?.(item.number)} stick={stick} number={item.number} title={item.title} line={item.line} />);
    } else if (item.kind === 'empty') {
      close();
      out.push(
        <Text key={item.key} style={styles.empty}>
          {item.text}
        </Text>,
      );
    } else {
      const gap = card.length > 0 && (item.kind === 'run' || item.kind === 'chapter' || item.kind === 'covered') ? <View key={`${item.key}-gap`} style={styles.gap} /> : null;
      if (gap) card.push(gap);
      if (item.kind === 'note') card.push(<NoteLine key={item.key} note={item.note} hideHighYield={highYield} onPress={() => onNote(item.note)} selected={selected === undefined ? undefined : selected === item.note.slug} />);
      else if (item.kind === 'chapter')
        card.push(
          <Text key={item.key} accessibilityRole="header" aria-level={3} style={styles.chapter}>
            {`Ch ${item.number} · ${item.title} · ${item.notes} notes`}
          </Text>,
        );
      else if (item.kind === 'covered') card.push(<CoveredRow key={item.key} number={item.number} title={item.title} by={item.by} onPress={() => onCovered(item.by.slug)} />);
      else card.push(<RunRow key={item.key} from={item.from} to={item.to} chapters={item.chapters} open={opened.has(item.from)} onToggle={() => onRun(item.from)} onChapter={onChapter} />);
      if (cut.kind !== 'section' && cut.kind !== 'empty' && (cut.place === 'last' || cut.place === 'only')) {
        block.push(
          <View key={`card-${item.key}`} style={styles.card}>
            {card}
          </View>,
        );
        card = [];
      }
    }
  }
  close();
  return <View onLayout={onLayout}>{out}</View>;
}

const styles = StyleSheet.create({
  card: { backgroundColor: color.surface, borderWidth: 1, borderColor: color.border, borderRadius: radius.xxl, paddingVertical: space.xs, overflow: 'hidden' },
  gap: { height: space.xs },
  chapter: { paddingTop: space.md, paddingHorizontal: space.lg, paddingLeft: space.lg + 24 + 14, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
  empty: { paddingVertical: space.md, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
