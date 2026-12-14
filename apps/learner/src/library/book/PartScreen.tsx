import type { LibraryNoteRow } from '@skillrx/contracts';
import { space } from '@skillrx/tokens';
import { AppScreen, BONES, Skeleton, StatePanel, StatusStrip } from '@skillrx/ui';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { usePageTitle } from '../../nav/usePageTitle';
import { useOnline } from '../../network/useOnline';
import { noAnswerCopy } from '../../states/failure';
import { OFFLINE_LIBRARY, STALE_LIBRARY } from '../../states/copy';
import { useAppChrome } from '../../today/useAppChrome';
import { useMeanwhileSubject } from '../useMeanwhileSubject';
import { BackToLibrary } from './BackToLibrary';
import { ChapterSheet } from './ChapterSheet';
import { filterEmpty } from './empty';
import { partFrom, showFrom, showParams } from './params';
import { partItems } from './part';
import { PartFoot } from './PartFoot';
import { PartHead } from './PartHead';
import { PartList } from './PartList';
import { ShowChips } from './ShowChips';
import { partTitle, type Show } from './show';
import { useLibraryPart } from './useBook';

const openNote = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug } });

/**
 * A part of the book on its own page (boards LibPartPhone, LibPartPortrait, LibPartFilteredPhone, LibStates; rules 2, 4,
 * 6 and 8): its head, the Show chips (the filter came with it from Home, and is the page's URL), then its sections and
 * notes in the book's order, chapters with no note as quiet runs that open their chapter's card, and the parts on
 * either side at its end. Every count is the server's.
 */
export function PartScreen({ wide }: { wide: boolean }) {
  const params = useLocalSearchParams<{ number: string; show?: string; hy?: string }>();
  const number = partFrom(params.number);
  const show = showFrom(params);
  const [subject] = useMeanwhileSubject();
  const { load, retry, refresh, refreshing, stale } = useLibraryPart(subject?.id ?? null, number ?? -1);
  const online = useOnline();
  const [opened, setOpened] = useState<ReadonlySet<number>>(new Set());
  const [chapterOpen, setChapterOpen] = useState<number | null>(null);
  const { nav, sheets } = useAppChrome('library', null, () => router.replace('/library'));
  const part = load.state === 'ready' ? load.data : null;
  usePageTitle(part ? partTitle(part) : 'Library');

  const { pick, hy } = show;
  const items = useMemo(() => (part ? partItems(part, { pick, hy }) : []), [part, pick, hy]);
  const setShow = (s: Show) => router.setParams({ show: undefined, hy: undefined, ...showParams(s) });
  const back = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/library', params: showParams(show) }));
  const toPart = (n: number) => router.replace({ pathname: '/library/part/[number]', params: { number: String(n), ...showParams(show) } });
  const onNote = (n: LibraryNoteRow) => openNote(n.slug);
  const toggleRun = (from: number) =>
    setOpened((o) => {
      const next = new Set(o);
      if (next.has(from)) next.delete(from);
      else next.add(from);
      return next;
    });

  // Onboarding is not finished: Today decides where the doctor goes.
  if (load.state === 'ready' && !load.data) return <Redirect href="/today" />;
  const strip = !part ? null : !online ? OFFLINE_LIBRARY : stale ? STALE_LIBRARY : null;
  let body;
  if (number === null || (load.state === 'failed' && load.failure.kind === 'notFound'))
    body = <StatePanel title="This part isn’t in the Library" body="It may have moved when the book’s contents were updated." actions={[{ label: 'Back to the Library', onPress: () => router.replace('/library') }]} />;
  else if (load.state === 'loading') body = <Skeleton bones={BONES.library} label="Loading the part" gap={space.lg} />;
  else if (load.state === 'failed') {
    const none = noAnswerCopy(load.failure);
    body = none ? (
      <StatePanel announce="status" title={none.title} body={none.body} actions={[{ label: none.action, onPress: retry }]} />
    ) : (
      <StatePanel title="Couldn’t load this part" body="Something went wrong, on our side or with the connection. Your place in each note is safe." actions={[{ label: 'Try again', onPress: retry }]} />
    );
  } else if (part) {
    const firstWeek = Math.min(...part.chapters.flatMap((c) => c.notes).filter((n) => n.state !== 'read' && (!show.hy || n.highYield)).map((n) => n.planWeek ?? Infinity));
    const empty = filterEmpty(part.counts, show, part.number > 0 ? `Part ${part.number}` : 'these chapters', Number.isFinite(firstWeek) ? firstWeek : null);
    body = (
      <View style={styles.body}>
        <PartHead part={part} onToday={openNote} />
        {part.counts.notes > 0 ? <ShowChips show={show} onShow={setShow} counts={wide ? part.counts : undefined} /> : null}
        {part.counts.notes === 0 ? (
          <StatePanel level={2} announce="status" title="Notes for this part are on the way" body="Each note appears here as soon as a doctor has reviewed it. Your plan does not wait for them." />
        ) : empty ? (
          <StatePanel level={2} announce="status" title={empty.title} body={empty.body ?? undefined} actions={[{ label: empty.action.label, onPress: () => setShow(empty.action.show), kind: 'secondary' }]} />
        ) : null}
        <PartList items={items} highYield={show.hy} opened={opened} onRun={toggleRun} onNote={onNote} onChapter={setChapterOpen} />
        <PartFoot part={part} onPart={toPart} />
      </View>
    );
  }

  const chapter = part?.chapters.find((c) => c.number === chapterOpen) ?? null;
  return (
    <>
      <AppScreen nav={nav} header={strip ? <StatusStrip text={strip.line} action={{ label: strip.action, onPress: refresh }} /> : undefined} refreshing={refreshing} onRefresh={refresh}>
        <View style={styles.page}>
          <BackToLibrary onPress={back} />
          {body}
        </View>
      </AppScreen>
      <ChapterSheet
        part={part?.number ?? 0}
        chapter={chapter}
        onClose={() => setChapterOpen(null)}
        onNote={(slug) => {
          setChapterOpen(null);
          openNote(slug);
        }}
      />
      {sheets}
    </>
  );
}

const styles = StyleSheet.create({
  page: { gap: space.sm },
  body: { gap: space.lg },
});
