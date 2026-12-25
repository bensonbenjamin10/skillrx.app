import { color, font, numerals, space, type } from '@skillrx/tokens';
import { type RefObject, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { LimitContext } from '../limit/LimitContext';
import type { ShelfBook } from '../shelf';
import { ChapterSheet } from './ChapterSheet';
import { FindContents } from './FindContents';
import { openNote, type OpenPart, openRow, openSections, partOpener } from './findOpen';
import { chapterOf, foundCount, partsIn } from './findView';
import { useFind } from './useFind';
import { useFindBlocks } from './useFindBlocks';

/**
 * What another book of the subject holds for the words typed (board PhoneFind): its name and how many, then its rows. A
 * note opens; a part or a section opens in that book (`onPart` where the page changes book in place). With nothing it
 * draws nothing, and says so to the line over the results (`onCount`). `first` holds what Enter opens here.
 */
export function FindOther({ book, query, first, onCount, onPart }: { book: ShelfBook; query: string; first: RefObject<Map<string, () => void>>; onCount: (slug: string, n: number | null) => void; onPart?: (book: string, n: number, section?: number) => void }) {
  const { slug, title } = book;
  const { gate } = useContext(LimitContext);
  const [chapter, setChapter] = useState<number | null>(null);
  const find = useFind(slug, null, query, null, true, true, false);
  const { contents, found, stateOf } = find;
  const all = useFindBlocks(find, query, null);
  // The name over them already says where they are.
  const blocks = useMemo(() => all.blocks.filter((b) => b.key !== 'h-rows' || b.kind !== 'head'), [all.blocks]);
  const parts = useMemo(() => (contents ? partsIn(contents, stateOf) : []), [contents, stateOf]);
  const count = found ? foundCount(found) : null;
  const n = count?.n ?? null;
  useEffect(() => {
    onCount(slug, n);
    return () => onCount(slug, null);
  }, [slug, n, onCount]);
  const toPart: OpenPart = onPart ? (number, section) => onPart(slug, number, section) : partOpener(slug);
  const row = blocks.find((b) => b.kind === 'row');
  const open = useRef<() => void>(() => undefined);
  open.current = () => row?.kind === 'row' && openRow(row.row, { onChapter: setChapter, gate, onPart: toPart });
  useEffect(() => {
    const at = first.current;
    if (row) at.set(slug, () => open.current());
    return () => {
      at.delete(slug);
    };
  }, [first, slug, !!row]);
  const card = contents && chapter !== null ? chapterOf(contents, chapter, stateOf) : null;
  if (contents && !blocks.length) return null;
  return (
    <View>
      <View style={styles.head}>
        <Text accessibilityRole="header" aria-level={2} style={styles.name}>{title}</Text>
        {count ? <Text style={styles.count}>{count.text}</Text> : null}
      </View>
      <FindContents query={query} blocks={blocks} ready={!!contents} failed={find.contentsFailed} onRetry={find.retry} parts={parts} onRow={(r) => openRow(r, { onChapter: setChapter, gate, onPart: toPart })} onMore={(key) => all.more(key, (number) => (onPart ? onPart(slug, number) : openSections(slug, number)))} quiet />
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
          toPart(card.part, card.chapter.section ?? undefined);
        } : undefined}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'baseline', gap: space.md, paddingHorizontal: space.xl, paddingTop: space.xs, paddingBottom: space.sm, borderBottomWidth: 1, borderBottomColor: color.line },
  name: { flex: 1, fontFamily: font.heading, fontSize: type.lead.size, lineHeight: type.lead.line, letterSpacing: -0.2, color: color.ink },
  count: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
});
