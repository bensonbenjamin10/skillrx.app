import type { LibraryHome } from '@skillrx/contracts';
import { color, font, space, type } from '@skillrx/tokens';
import { router } from 'expo-router';
import { useCallback, useContext, useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { handWords } from '../../search/handoff';
import { LimitContext } from '../limit/LimitContext';
import { anyOf, type ShelfBook } from '../shelf';
import type { Finding } from '../useFinding';
import { ChapterSheet } from './ChapterSheet';
import { FindCard } from './FindCard';
import { type InPart, openNote, type OpenPart, openRow, openSections, partOpener } from './findOpen';
import { FindOther } from './FindOther';
import { chapterOf, partsIn } from './findView';
import type { useFind } from './useFind';
import { useFindBlocks } from './useFindBlocks';

/**
 * Find's results under the field (boards LibFindPhone, LibFindTablet, LibFindMore): "Results for … in Harrison's 21e",
 * then the card. A note opens, a chapter with no note opens its card, a section opens its part at that section, a part
 * opens its page, a hit inside a note opens the note at that passage. Every note opening goes through the daily-limit
 * gate of the screen it is on (`LimitContext`): a part's (review M1) and Library Home's (the R1-179 follow-up).
 * In a subject with several books the open one's matches come first, then each other book's under its name (`FindOther`).
 */
export function FindArea({ finding, book, slug = null, books = [], parts, find, here, peeked = null, onPeek, onPart, onOther }: {
  finding: Finding;
  /** The open book's name. */
  book: string;
  /** The open book, in a subject with several, and all of them. */
  slug?: string | null;
  books?: ShelfBook[];
  /** The open book's parts as Home counts them; counted from its contents when Home did not load. */
  parts?: LibraryHome['parts'];
  find: ReturnType<typeof useFind>;
  /** Find inside one part (from its head): rows drop their part, its own sections jump inside it, and "Search all of …" follows. */
  here?: InPart;
  /** Beside the open note: the one it shows (lit in the list), and what shows one there. */
  peeked?: string | null;
  onPeek?: (slug: string, part: number) => void;
  /** Beside the parts: a part (or a section of it) found opens in place; in another book, `onOther`. */
  onPart?: OpenPart;
  onOther?: (book: string, n: number, section?: number) => void;
}) {
  const { query, chapter, setChapter } = finding;
  const q = query.trim();
  const inPart = here?.number ?? null;
  const { gate } = useContext(LimitContext);
  const { contents, found, stateOf } = find;
  const { blocks, more } = useFindBlocks(find, query, inPart);
  const card = contents && chapter !== null ? chapterOf(contents, chapter, stateOf) : null;
  const toPart = onPart ?? partOpener(slug);
  const counted = useMemo(() => parts ?? (contents ? partsIn(contents, stateOf) : []), [parts, contents, stateOf]);
  const rest = books.filter((b) => b.slug !== slug);
  // How many results each other book holds, once its contents are in.
  const [held, setHeld] = useState<Readonly<Record<string, number | null>>>({});
  const onCount = useCallback((of: string, n: number | null) => setHeld((h) => (h[of] === n ? h : { ...h, [of]: n })), []);
  const none = rest.length > 0 && !!contents && !!found && found.kind !== 'empty' && blocks.length === 0;
  const nowhere = none && rest.every((b) => held[b.slug] === 0);
  const line = none ? `Nothing in ${nowhere ? anyOf([book, ...rest.map((b) => b.title)]) : book}.` : `Results for “${q}” in ${inPart !== null && inPart > 0 ? `Part ${inPart}` : book}`;
  return (
    <View style={styles.area}>
      <Text style={[styles.results, none && styles.none]} accessibilityLiveRegion="polite">{line}</Text>
      <FindCard
        query={query}
        blocks={blocks}
        ready={!!contents}
        short={found?.kind === 'empty'}
        failed={find.contentsFailed}
        onRetry={find.retry}
        notes={find.notes}
        parts={counted}
        onRow={(r) => openRow(r, { onChapter: setChapter, here, onPeek, gate, onPart: toPart })}
        lit={peeked}
        onMore={(key) => more(key, (n) => (here && n === here.number ? here.onSections() : onPart ? onPart(n) : openSections(slug, n)))}
        onHit={(h) => gate(h.topic.slug, () => openNote(h.topic.slug, h.anchor.block))}
        onSeeAll={() => {
          handWords(q);
          router.push({ pathname: '/search', params: { scope: 'notes' } });
        }}
        onAskRx={() => {
          handWords(q, true);
          router.push('/search');
        }}
        others={rest.length ? rest.map((b) => <FindOther key={b.slug} book={b} query={query} first={finding.others} onCount={onCount} onPart={onOther} />) : undefined}
      />
      <ChapterSheet
        part={card?.part ?? 0}
        chapter={card?.chapter ?? null}
        onClose={() => setChapter(null)}
        onNote={(note) => {
          setChapter(null);
          gate(note, () => openNote(note));
        }}
        onShowInPart={card ? () => {
          setChapter(null);
          if (here && card.part === here.number) return card.chapter.section !== null ? here.onSection(card.chapter.section) : here.onTop();
          toPart(card.part, card.chapter.section ?? undefined);
        } : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  area: { gap: space.sm },
  results: { paddingHorizontal: space.xl, paddingTop: space.md, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted },
  none: { fontSize: type.label.size, lineHeight: type.label.line },
});
