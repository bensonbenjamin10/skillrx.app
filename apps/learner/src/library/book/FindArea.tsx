import type { LibraryHome } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { ChapterSheet } from './ChapterSheet';
import { FindCard } from './FindCard';
import { chapterOf, findBlocks, type FindRow } from './findView';
import type { useFind } from './useFind';

const openNote = (slug: string, at?: string) => router.push({ pathname: '/topic/[slug]', params: at ? { slug, at } : { slug } });
const openPart = (n: number, section?: number) => router.push({ pathname: '/library/part/[number]', params: section ? { number: String(n), at: String(section) } : { number: String(n) } });

/** What Enter (or Search on the keyboard) opens: the first result, as a tap would (LibFindMore). */
export function openRow(row: FindRow, onChapter: (n: number) => void, wide = false): void {
  // On two columns a note is chosen in its part, beside the list (rule 8).
  if (row.kind === 'note' && wide) router.push({ pathname: '/library/part/[number]', params: { number: String(row.part), note: row.slug } });
  else if (row.kind === 'note') openNote(row.slug);
  else if (row.kind === 'chapter') onChapter(row.number);
  else if (row.kind === 'section') openPart(row.part, row.number);
  else openPart(row.number);
}

/**
 * Find's results under the field (boards LibFindPhone, LibFindTablet, LibFindMore): "Results for … in Harrison's 21e",
 * then the card. A note opens, a chapter with no note opens its card, a section opens its part at that section, a part
 * opens its page, a hit inside a note opens the note at that passage.
 */
export function FindArea({ query, book, parts, find, chapter, onChapter, inPart = null, onSection, wide = false }: {
  query: string;
  book: string;
  parts: LibraryHome['parts'];
  find: ReturnType<typeof useFind>;
  chapter: number | null;
  onChapter: (n: number | null) => void;
  /** Find inside one part (from its head): rows drop their part, and "Search all of …" follows. */
  inPart?: number | null;
  /** In a part, a section found jumps to its head instead of opening the part again. */
  onSection?: (n: number) => void;
  /** Two columns: a note found is chosen in its part instead of opened. */
  wide?: boolean;
}) {
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const { contents, found, stateOf } = find;
  const blocks = useMemo(() => (contents && found ? findBlocks(contents, found, query, stateOf, open, inPart) : []), [contents, found, query, stateOf, open, inPart]);
  const card = contents && chapter !== null ? chapterOf(contents, chapter, stateOf) : null;
  const onMore = (key: string) => {
    if (key.startsWith('part-open-')) return openPart(Number(key.slice('part-open-'.length)));
    setOpen((o) => new Set(o).add(key));
  };
  return (
    <View style={styles.area}>
      <Text style={styles.results}>{`Results for “${query.trim()}” in ${inPart !== null && inPart > 0 ? `Part ${inPart}` : book}`}</Text>
      <FindCard
        query={query}
        blocks={blocks}
        ready={!!contents}
        failed={find.contentsFailed}
        onRetry={find.retry}
        notes={find.notes}
        parts={parts}
        onRow={(r) => (r.kind === 'section' && onSection && r.part === inPart ? onSection(r.number) : openRow(r, onChapter, wide))}
        onMore={onMore}
        onHit={(h) => openNote(h.topic.slug, h.anchor.block)}
      />
      <ChapterSheet
        part={card?.part ?? 0}
        chapter={card?.chapter ?? null}
        onClose={() => onChapter(null)}
        onNote={(slug) => {
          onChapter(null);
          openNote(slug);
        }}
        onShowInPart={card ? () => {
          onChapter(null);
          if (onSection && card.part === inPart && card.chapter.section !== null) onSection(card.chapter.section);
          else openPart(card.part, card.chapter.section ?? undefined);
        } : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  area: { gap: space.sm },
  results: { paddingHorizontal: space.xs, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
