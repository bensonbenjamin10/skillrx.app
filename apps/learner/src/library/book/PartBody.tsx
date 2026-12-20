import type { LibraryNoteRow, LibraryPart } from '@skillrx/contracts';
import { space } from '@skillrx/tokens';
import { BONES, Skeleton, StatePanel } from '@skillrx/ui';
import { router } from 'expo-router';
import { useMemo, type ComponentRef, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { noAnswerCopy } from '../../states/failure';
import type { TabLoad } from '../../states/useTabLoad';
import { ChapterSheet } from './ChapterSheet';
import { filterEmpty } from './empty';
import type { PartItem } from './part';
import { PartFoot } from './PartFoot';
import { PartHead } from './PartHead';
import { PartList } from './PartList';
import { ShowChips } from './ShowChips';
import type { Show } from './show';
import { InkCountsContext, useInkCounts } from '../useInkCounts';

interface Props {
  number: number | null;
  load: TabLoad<LibraryPart | null>;
  retry: () => void;
  show: Show;
  setShow: (s: Show) => void;
  wide: boolean;
  items: PartItem[];
  opened: ReadonlySet<number>;
  onRun: (from: number) => void;
  onNote: (n: LibraryNoteRow) => void;
  onToday: (slug: string) => void;
  chapter: number | null;
  onChapter: (n: number | null) => void;
  onPart: (n: number) => void;
  headRef: (n: number) => (node: ComponentRef<typeof View> | null) => void;
  onListLayout: () => void;
  /** Where a section's head is held from the scroller's top (the web). */
  stick: number;
  /** Two columns: the part's head is in the pane, and rows choose (`selected`). */
  two: boolean;
  selected: string | null;
  /** The daily limit's panel, said once at the top of the list (R1-179, rule 1); null when free reading is left. */
  banner?: ReactNode;
}

/**
 * A part's page under its tools, in every state (board LibStates): loading shapes, not found, couldn't load, a part
 * with no notes yet, a filter with nothing in it, and the list with the parts on either side. With the pen, each note
 * she wrote in shows a pen mark and a count (board PenAcrossApp, R1-173; `useInkCounts`).
 */
export function PartBody({ number, load, retry, show, setShow, wide, items, opened, onRun, onNote, onToday, chapter, onChapter, onPart, headRef, onListLayout, stick, two, selected, banner }: Props) {
  const loaded = load.state === 'ready' ? load.data : null;
  const inkCounts = useInkCounts(useMemo(() => loaded?.chapters.flatMap((c) => c.notes) ?? [], [loaded]));
  if (number === null || (load.state === 'failed' && load.failure.kind === 'notFound'))
    return <StatePanel title="This part isn’t in the Library" body="It may have moved when the book’s contents were updated." actions={[{ label: 'Back to the Library', onPress: () => router.replace('/library') }]} />;
  if (load.state === 'loading') return <Skeleton bones={BONES.library} label="Loading the part" gap={space.lg} />;
  if (load.state === 'failed') {
    const none = noAnswerCopy(load.failure);
    return none ? (
      <StatePanel announce="status" title={none.title} body={none.body} actions={[{ label: none.action, onPress: retry }]} />
    ) : (
      // LibStates: the server's reference when it sent one, and "Try again" as the quieter button (design pass M4).
      <StatePanel title="Couldn’t load this part" body={`Something went wrong, on our side or with the connection. Your place in each note is safe.${load.failure.kind === 'other' && load.failure.ref ? ` (Ref ${load.failure.ref})` : ''}`} actions={[{ label: 'Try again', onPress: retry, kind: 'secondary' }]} />
    );
  }
  const part = load.data;
  if (!part) return null;
  const toRead = part.chapters.flatMap((c) => c.notes).filter((n) => n.state !== 'read' && (!show.hy || n.highYield) && n.planWeek !== null);
  const firstWeek = toRead.length ? Math.min(...toRead.map((n) => n.planWeek!)) : null;
  const empty = filterEmpty(part.counts, show, part.number > 0 ? `Part ${part.number}` : 'these chapters', firstWeek);
  const card = part.chapters.find((c) => c.number === chapter) ?? null;
  return (
    <View style={styles.body}>
      {two ? null : <PartHead part={part} onToday={onToday} />}
      {banner}
      {part.counts.notes > 0 ? <ShowChips show={show} onShow={setShow} counts={wide ? part.counts : undefined} /> : null}
      {/* A part whose chapters are all covered by notes of other parts has nothing on the way: its rows say so. */}
      {part.counts.notes === 0 && part.counts.chaptersWithNotes === 0 ? (
        <StatePanel level={2} fill announce="status" title="Notes for this part are on the way" body="Each note appears here as soon as a doctor has reviewed it. Your plan does not wait for them." />
      ) : empty ? (
        <StatePanel level={2} announce="status" title={empty.title} body={empty.body ?? undefined} actions={[{ label: empty.action.label, onPress: () => setShow(empty.action.show), kind: 'secondary' }]} />
      ) : null}
      {/* A filter with nothing in it shows its panel alone (LibStates). */}
      {empty ? null : (
        <InkCountsContext.Provider value={inkCounts}>
          <PartList items={items} highYield={show.hy} opened={opened} onRun={onRun} onNote={onNote} onChapter={onChapter} onCovered={onToday} headRef={headRef} onLayout={onListLayout} stick={stick} selected={two ? selected : undefined} />
        </InkCountsContext.Provider>
      )}
      <PartFoot part={part} onPart={onPart} />
      <ChapterSheet
        part={part.number}
        chapter={card}
        onClose={() => onChapter(null)}
        onNote={(slug) => {
          onChapter(null);
          onToday(slug);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  body: { gap: space.lg },
});
