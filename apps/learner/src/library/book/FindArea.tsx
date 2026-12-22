import type { LibraryHome } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { router } from 'expo-router';
import { useContext, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LimitContext, type Gate } from '../limit/LimitContext';
import { ChapterSheet } from './ChapterSheet';
import { handWords } from '../../search/handoff';
import { FindCard } from './FindCard';
import { chapterOf, findBlocks, type FindRow } from './findView';
import { rowWay } from './noteWays';
import type { useFind } from './useFind';

const openNote = (slug: string, at?: string) => router.push({ pathname: '/topic/[slug]', params: at ? { slug, at } : { slug } });
const openPart = (n: number, section?: number) => router.push({ pathname: '/library/part/[number]', params: section ? { number: String(n), at: String(section) } : { number: String(n) } });
/** "Open Sections" from Find: the part, with its Sections open. */
const openSections = (n: number) => router.push({ pathname: '/library/part/[number]', params: { number: String(n), sections: '1' } });

/** In a part, its own sections jump inside it, and its own Sections open where it is. */
export interface InPart {
  number: number;
  onSection: (n: number) => void;
  onSections: () => void;
  onTop: () => void;
}

const ungated: Gate = (_slug, open) => open();

/** A row, opened as a tap opens it (`rowWay`); a note only ever through `gate` (at the daily limit, the limit sheet). */
export function openRow(row: FindRow, onChapter: (n: number) => void, wide = false, here?: InPart, onPeek?: (slug: string, part: number) => void, gate: Gate = ungated, onPart: (n: number, section?: number) => void = openPart): void {
  const way = rowWay(row, wide, here?.number ?? null, !!onPeek);
  if (way.to === 'section-here') here?.onSection(way.number);
  // On two columns a note found previews beside the results, and Find stays (design pass M3, board LibFindWeb).
  else if (way.to === 'peek') onPeek?.(way.slug, way.part);
  // On two columns a note is chosen in its part, beside the list (rule 8), where the part's gate holds its Open.
  else if (way.to === 'choose') router.push({ pathname: '/library/part/[number]', params: { number: String(way.part), note: way.slug } });
  else if (way.to === 'note') gate(way.slug, () => openNote(way.slug));
  else if (way.to === 'chapter') onChapter(way.number);
  else if (way.to === 'top') here?.onTop();
  else onPart(way.number, way.section);
}

/** What Enter (or Search on the keyboard) opens: the first result, as a tap would (rule 11, LibFindMore). */
export function submitFind(find: ReturnType<typeof useFind>, query: string, onChapter: (n: number) => void, wide: boolean, here?: InPart, onPeek?: (slug: string, part: number) => void, gate?: Gate, onPart?: (n: number, section?: number) => void): void {
  const first = find.contents && find.found ? findBlocks(find.contents, find.found, query, find.stateOf, new Set(), here?.number ?? null).find((b) => b.kind === 'row') : undefined;
  if (first?.kind === 'row') openRow(first.row, onChapter, wide, here, onPeek, gate, onPart);
}

/**
 * Find's results under the field (boards LibFindPhone, LibFindTablet, LibFindMore): "Results for … in Harrison's 21e",
 * then the card. A note opens, a chapter with no note opens its card, a section opens its part at that section, a part
 * opens its page, a hit inside a note opens the note at that passage. Every note opening goes through the daily-limit
 * gate of the screen it is on (`LimitContext`): a part's (review M1) and Library Home's (the R1-179 follow-up).
 */
export function FindArea({ query, book, parts, find, chapter, onChapter, here, wide = false, peeked = null, onPeek, onPart }: {
  query: string;
  book: string;
  parts: LibraryHome['parts'];
  find: ReturnType<typeof useFind>;
  chapter: number | null;
  onChapter: (n: number | null) => void;
  /** Find inside one part (from its head): rows drop their part, its own sections jump inside it, and "Search all of …" follows. */
  here?: InPart;
  /** Two columns: a note found is chosen in its part instead of opened. */
  wide?: boolean;
  /** Beside the parts: a part (or a section of it) found opens in place. */
  onPart?: (n: number, section?: number) => void;
  /** Beside the open note: the one it shows (lit in the list), and what shows one there. */
  peeked?: string | null;
  onPeek?: (slug: string, part: number) => void;
}) {
  const inPart = here?.number ?? null;
  const { gate } = useContext(LimitContext);
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  const { contents, found, stateOf } = find;
  const blocks = useMemo(() => (contents && found ? findBlocks(contents, found, query, stateOf, open, inPart) : []), [contents, found, query, stateOf, open, inPart]);
  const card = contents && chapter !== null ? chapterOf(contents, chapter, stateOf) : null;
  const onMore = (key: string) => {
    if (key.startsWith('part-open-')) {
      const n = Number(key.slice('part-open-'.length));
      return here && n === here.number ? here.onSections() : onPart ? onPart(n) : openSections(n);
    }
    setOpen((o) => new Set(o).add(key));
  };
  return (
    <View style={styles.area}>
      <Text style={styles.results} accessibilityLiveRegion="polite">{`Results for “${query.trim()}” in ${inPart !== null && inPart > 0 ? `Part ${inPart}` : book}`}</Text>
      <FindCard
        query={query}
        blocks={blocks}
        ready={!!contents}
        short={found?.kind === 'empty'}
        failed={find.contentsFailed}
        onRetry={find.retry}
        notes={find.notes}
        parts={parts}
        onRow={(r) => openRow(r, onChapter, wide, here, onPeek, gate, onPart)}
        lit={peeked}
        onMore={onMore}
        onHit={(h) => gate(h.topic.slug, () => openNote(h.topic.slug, h.anchor.block))}
        onSeeAll={() => {
          handWords(query.trim());
          router.push({ pathname: '/search', params: { scope: 'notes' } });
        }}
        onAskRx={() => {
          handWords(query.trim(), true);
          router.push('/search');
        }}
      />
      <ChapterSheet
        part={card?.part ?? 0}
        chapter={card?.chapter ?? null}
        onClose={() => onChapter(null)}
        onNote={(slug) => {
          onChapter(null);
          gate(slug, () => openNote(slug));
        }}
        onShowInPart={card ? () => {
          onChapter(null);
          if (here && card.part === here.number) return card.chapter.section !== null ? here.onSection(card.chapter.section) : here.onTop();
          (onPart ?? openPart)(card.part, card.chapter.section ?? undefined);
        } : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  area: { gap: space.sm },
  results: { paddingHorizontal: space.xl, paddingTop: space.md, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
});
