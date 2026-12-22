import type { LibraryNoteRow, LibraryPart } from '@skillrx/contracts';
import { useMemo, useState, type ComponentRef, type RefObject } from 'react';
import type { LayoutChangeEvent, View } from 'react-native';
import type { TabLoad } from '../../states/useTabLoad';
import { LibraryBones } from '../LibraryBones';
import { LibraryMessage } from '../LibraryMessage';
import { failureWords } from '../LibraryStates';
import { InkCountsContext, useInkCounts } from '../useInkCounts';
import { ChapterSheet } from './ChapterSheet';
import { filterEmpty } from './empty';
import { partItems } from './part';
import { PartFoot } from './PartFoot';
import { PartList } from './PartList';
import type { Show } from './show';

interface Props {
  load: TabLoad<LibraryPart | null>;
  retry: () => void;
  /** Leaves a part that is not in the book. */
  onLibrary: () => void;
  show: Show;
  setShow: (s: Show) => void;
  /** A row pressed. */
  onNote: (n: LibraryNoteRow) => void;
  /** A note named by its slug: a covered chapter's, or the nearest to one with none. */
  onSlug: (slug: string) => void;
  onPart: (n: number) => void;
  headRef: (n: number) => (node: ComponentRef<typeof View> | null) => void;
  onListLayout: (e: LayoutChangeEvent) => void;
  rowRef?: RefObject<ComponentRef<typeof View> | null>;
  /** Beside the open note: the one it shows. */
  selected?: string | null;
  gutter?: number;
}

/**
 * A part's list, in every state: loading shapes, not found, couldn't load, a part with no notes yet, a filter with
 * nothing in it (board StatePartNone), and the list with the parts on either side. With the pen, each note she wrote in
 * shows a pen mark and a count (board PenAcrossApp, R1-173; `useInkCounts`).
 */
export function PartBody({ load, retry, onLibrary, show, setShow, onNote, onSlug, onPart, headRef, onListLayout, rowRef, selected, gutter }: Props) {
  const part = load.state === 'ready' ? load.data : null;
  const inkCounts = useInkCounts(useMemo(() => part?.chapters.flatMap((c) => c.notes) ?? [], [part]));
  const [chapter, setChapter] = useState<number | null>(null);
  const [opened, setOpened] = useState<ReadonlySet<number>>(new Set());
  const { pick, hy, short } = show;
  const items = useMemo(() => (part ? partItems(part, { pick, hy, short }) : []), [part, pick, hy, short]);
  if (load.state === 'loading') return <LibraryBones kind="notes" label="Loading the part" gutter={gutter} />;
  if (load.state === 'failed') {
    if (load.failure.kind === 'notFound') return <LibraryMessage announce="alert" gutter={gutter} title="This part isn’t in the Library" body="It may have moved when the book’s contents were updated." action={{ label: 'Back to the Library', onPress: onLibrary }} />;
    const w = failureWords(load.failure, 'this part');
    return <LibraryMessage announce={w.quiet ? 'status' : 'alert'} gutter={gutter} title={w.title} body={w.body} action={{ label: w.action, onPress: retry }} />;
  }
  if (!part) return null;
  const empty = filterEmpty(part.counts, show, part.number > 0 ? `Part ${part.number}` : 'these chapters');
  const onRun = (from: number) =>
    setOpened((o) => {
      const next = new Set(o);
      if (!next.delete(from)) next.add(from);
      return next;
    });
  // Its chapters may still all be covered by notes of other parts: then its rows say so.
  const waiting = part.counts.notes === 0 && part.counts.chaptersWithNotes === 0;
  return (
    <InkCountsContext.Provider value={inkCounts}>
      {waiting ? <LibraryMessage announce="status" level={2} gutter={gutter} title="Notes for this part are on the way" body="Each note appears here as soon as a doctor has reviewed it. Your plan does not wait for them." /> : null}
      {empty ? (
        <LibraryMessage announce="status" level={2} gutter={gutter} title={empty.title} body={empty.body} action={{ label: empty.action.label, onPress: () => setShow(empty.action.show) }} />
      ) : (
        <PartList items={items} opened={opened} onRun={onRun} onNote={onNote} onChapter={setChapter} onCovered={onSlug} headRef={headRef} onLayout={onListLayout} rowRef={rowRef} selected={selected} gutter={gutter} />
      )}
      <PartFoot part={part} onPart={onPart} gutter={gutter} />
      <ChapterSheet
        part={part.number}
        chapter={part.chapters.find((c) => c.number === chapter) ?? null}
        onClose={() => setChapter(null)}
        onNote={(slug) => {
          setChapter(null);
          onSlug(slug);
        }}
      />
    </InkCountsContext.Provider>
  );
}
