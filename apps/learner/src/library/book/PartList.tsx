import type { LibraryNoteRow } from '@skillrx/contracts';
import { useEffect, useState, type ComponentRef, type RefObject } from 'react';
import { View, type LayoutChangeEvent } from 'react-native';
import { CoveredRow } from './CoveredRow';
import { NoteLine } from './NoteLine';
import type { PartItem } from './part';
import { RunRow } from './RunRow';
import { SectionHead } from './SectionHead';

interface Props {
  items: PartItem[];
  /** The runs of chapters opened ("List them"), by their first chapter. */
  opened: ReadonlySet<number>;
  onRun: (from: number) => void;
  onNote: (note: LibraryNoteRow) => void;
  onChapter: (chapter: number) => void;
  /** A covered chapter's row: open the note that covers it, by slug. */
  onCovered: (slug: string) => void;
  /** Beside the open note: which one it shows. Undefined where a tap opens the note. */
  selected?: string | null;
  gutter?: number;
  /** The list's layout changed: its heads are measured again. */
  onLayout?: (e: LayoutChangeEvent) => void;
  /** The lit row's node (`selected`). */
  rowRef?: RefObject<ComponentRef<typeof View> | null>;
  /** Each section head's node, for a jump from Sections. */
  headRef?: (n: number) => (node: ComponentRef<typeof View> | null) => void;
}

/** The first rows are drawn at once and the rest a frame later, so a part of 117 chapters opens without waiting for its last row. */
const FIRST = 40;

/**
 * A part's list, edge to edge (boards PartPhone, LibraryUpright, LibrarySide): each section's head, then its notes as rows
 * closed by a rule; a chapter another note covers opens that note; chapters with no note wait as one quiet row. The
 * book's order throughout; sections never fold.
 */
export function PartList({ items, opened, onRun, onNote, onChapter, onCovered, headRef, selected, onLayout, rowRef, gutter }: Props) {
  const [all, setAll] = useState(items.length <= FIRST);
  useEffect(() => {
    if (all) return;
    const t = setTimeout(() => setAll(true), 0);
    return () => clearTimeout(t);
  }, [all]);
  return (
    <View onLayout={onLayout}>
      {(all ? items : items.slice(0, FIRST)).map((item) => {
        if (item.kind === 'section') return <SectionHead key={item.key} ref={headRef?.(item.number)} number={item.number} title={item.title} line={item.line} gutter={gutter} />;
        if (item.kind === 'note') return <NoteLine key={item.key} rowRef={selected === item.note.slug ? rowRef : undefined} note={item.note} onPress={onNote} selected={selected === undefined ? undefined : selected === item.note.slug} gutter={gutter} />;
        if (item.kind === 'covered') return <CoveredRow key={item.key} number={item.number} title={item.title} by={item.by} onPress={() => onCovered(item.by.slug)} gutter={gutter} />;
        return <RunRow key={item.key} from={item.from} to={item.to} chapters={item.chapters} open={opened.has(item.from)} onToggle={() => onRun(item.from)} onChapter={onChapter} gutter={gutter} />;
      })}
    </View>
  );
}
