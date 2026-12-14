import type { LibraryNoteRow } from '@skillrx/contracts';
import { color, space } from '@skillrx/tokens';
import { AppScreen, Button, StatusStrip, useAppLayout } from '@skillrx/ui';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import { usePageTitle } from '../../nav/usePageTitle';
import { useOnline } from '../../network/useOnline';
import { OFFLINE_LIBRARY, STALE_LIBRARY } from '../../states/copy';
import { useAppChrome } from '../../today/useAppChrome';
import { useMeanwhileSubject } from '../useMeanwhileSubject';
import { LibraryHead } from '../LibraryHead';
import { NotePreview } from '../NotePreview';
import { AllPartsRow } from './AllPartsRow';
import { BackToLibrary } from './BackToLibrary';
import { PartOverview } from './PartOverview';
import { CompactHead } from './CompactHead';
import { FindArea } from './FindArea';
import { FindField } from './FindField';
import { partFrom, showFrom, showParams } from './params';
import { partItems } from './part';
import { PartBody } from './PartBody';
import { PartTools } from './PartTools';
import { SectionsDrawer } from './SectionsDrawer';
import { countOf, filtered, partTitle, type Show } from './show';
import { useFind } from './useFind';
import { useLibraryPart } from './useBook';
import { usePartJump } from './usePartJump';

const openNote = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug } });

/**
 * A part of the book on its own page (boards LibPartPhone, LibPartPortrait, LibPartFilteredPhone, LibSections*,
 * LibPartSwitchPhone, LibStates; rules 2 to 8): "‹ Library" with Find in this part and Sections, the part's head and
 * the Show chips (the filter is the page's URL), its list, and the parts on either side. Past its head a compact head
 * holds the tools and the filter. Sections jumps to a section and switches part; `at` in the URL opens at a section.
 */
export function PartScreen({ wide }: { wide: boolean }) {
  const params = useLocalSearchParams<{ number: string; show?: string; hy?: string; at?: string; note?: string }>();
  const chosen = typeof params.note === 'string' ? params.note : null;
  const number = partFrom(params.number);
  const show = showFrom(params);
  const at = partFrom(params.at);
  const jumper = usePartJump(filtered(show));
  const [subject] = useMeanwhileSubject();
  const { load, retry, refresh, refreshing, stale } = useLibraryPart(subject?.id ?? null, number ?? -1);
  const online = useOnline();
  const layout = useAppLayout();
  const two = layout.columns === 2;
  const [opened, setOpened] = useState<ReadonlySet<number>>(new Set());
  const [chapterOpen, setChapterOpen] = useState<number | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [here, setHere] = useState<number | null>(null);
  const [finding, setFinding] = useState(false);
  const [query, setQuery] = useState('');
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const tools = useRef<ComponentRef<typeof View>>(null);
  const { nav, sheets } = useAppChrome('library', null, () => router.replace('/library'));
  const part = load.state === 'ready' ? load.data : null;
  const find = useFind(subject?.id ?? null, null, finding ? query : '', number);
  usePageTitle(part ? partTitle(part) : 'Library');
  const { pick, hy } = show;
  const items = useMemo(() => (part ? partItems(part, { pick, hy }) : []), [part, pick, hy]);
  // Opened at a section (from Find, or Home's link): jump once the list is drawn.
  const jumped = useRef<string | null>(null);
  useEffect(() => {
    const key = `${number}:${at}`;
    if (!part || at === null || jumped.current === key) return;
    jumped.current = key;
    setTimeout(() => void jumper.jump(at), 50);
  }, [part, at, number, jumper]);

  // Web: Esc closes the preview back to the part's overview (rule 9).
  useEffect(() => {
    if (Platform.OS !== 'web' || !chosen) return;
    type Key = { key: string };
    type Doc = { addEventListener(t: 'keydown', f: (e: Key) => void): void; removeEventListener(t: 'keydown', f: (e: Key) => void): void };
    const doc = (globalThis as { document?: Doc }).document;
    const on = (e: Key) => e.key === 'Escape' && router.setParams({ note: undefined });
    doc?.addEventListener('keydown', on);
    return () => doc?.removeEventListener('keydown', on);
  }, [chosen]);

  if (load.state === 'ready' && !load.data) return <Redirect href="/today" />;

  const setShow = (s: Show) => router.setParams({ show: undefined, hy: undefined, ...showParams(s) });
  const back = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/library', params: showParams(show) }));
  const toPart = (n: number) => {
    setDrawer(false);
    router.replace({ pathname: '/library/part/[number]', params: { number: String(n), ...showParams(show) } });
  };
  const openFind = () => {
    jumper.toTop();
    setFinding(true);
    setTimeout(() => field.current?.focus(), 50);
  };
  const closeFind = () => {
    setQuery('');
    setFinding(false);
  };
  const openSections = async () => {
    setHere((await jumper.here()) ?? at ?? part?.today?.section ?? null);
    setDrawer(true);
  };
  const toSection = (n: number) => {
    setDrawer(false);
    closeFind();
    setHere(n);
    setTimeout(() => void jumper.jump(n), 50);
  };
  // Two columns: a row chooses the note the pane shows, replacing the history entry (rule 8); pressed again, it opens.
  const onNote = (n: LibraryNoteRow) => (!two || chosen === n.slug ? openNote(n.slug) : router.setParams({ note: n.slug }));
  const unchoose = () => router.setParams({ note: undefined });
  const note = two && part && chosen ? (part.chapters.flatMap((c) => c.notes).find((n) => n.slug === chosen) ?? null) : null;
  const toggleRun = (from: number) =>
    setOpened((o) => {
      const next = new Set(o);
      if (next.has(from)) next.delete(from);
      else next.add(from);
      return next;
    });

  const strip = !part ? null : !online ? OFFLINE_LIBRARY : stale ? STALE_LIBRARY : null;
  const sections = !!part && part.sections.length > 0;
  const searching = finding && query.trim().length > 0;
  return (
    <>
      <AppScreen
        nav={nav}
        header={
          two ? (
            <LibraryHead strip={strip} onRefresh={refresh} line={part ? `${part.book.shortLabel} · ${part.own ? `your ${part.subject.name} textbook` : part.subject.name}` : null} meanwhile={null} />
          ) : strip ? (
            <StatusStrip text={strip.line} action={{ label: strip.action, onPress: refresh }} />
          ) : undefined
        }
        aside={two ? part ? note ? <NotePreview note={note} onOpen={() => openNote(note.slug)} onClose={unchoose} /> : <PartOverview part={part} onToday={openNote} onSection={toSection} /> : <View /> : undefined}
        refreshing={refreshing}
        onRefresh={refresh}
        // packages/ui resolves its own copy of react-native's types: the same ScrollView at run time.
        scrollRef={jumper.scroll as never}
        onScroll={jumper.onScroll}
        overlay={
          part && !two && jumper.compact && !finding ? (
            <View style={[styles.overlay, { paddingHorizontal: layout.gutter }]}>
              <View style={{ width: layout.contentWidth }}>
                <CompactHead title={partTitle(part)} show={show} count={countOf(part.counts, show)} onBack={back} onFind={openFind} onSections={() => void openSections()} onClear={() => setShow({ pick: 'all', hy: false })} sections={sections} anchor={tools} />
              </View>
            </View>
          ) : undefined
        }
      >
        <View style={styles.page}>
          <View style={styles.top}>
            {two && part ? <AllPartsRow number={part.number} title={partTitle(part)} onBack={back} /> : <BackToLibrary onPress={back} />}
            {part ? <PartTools ref={tools} sections={sections} onFind={openFind} onSections={() => void openSections()} /> : null}
          </View>
          {finding && part ? (
            <View style={styles.find}>
              <FindField ref={field} value={query} onChange={setQuery} active onFocus={() => undefined} onCancel={closeFind} onSubmit={() => undefined} placeholder={`Find in ${partTitle(part)}`} />
              {searching ? (
                <>
                  <FindArea query={query} book={part.book.shortLabel} parts={[]} find={find} chapter={chapterOpen} onChapter={setChapterOpen} inPart={part.number} onSection={toSection} wide={two} />
                  <Button variant="link" label={`Search all of ${part.book.shortLabel}`} onPress={() => router.push({ pathname: '/library', params: { q: query } })} style={styles.all} />
                </>
              ) : null}
            </View>
          ) : null}
          {searching ? null : (
            <PartBody
              number={number}
              load={load}
              retry={retry}
              show={show}
              setShow={setShow}
              wide={wide}
              items={items}
              opened={opened}
              onRun={toggleRun}
              onNote={onNote}
              onToday={openNote}
              chapter={finding ? null : chapterOpen}
              onChapter={setChapterOpen}
              onPart={toPart}
              headRef={jumper.headRef}
              two={two}
              selected={chosen}
            />
          )}
        </View>
      </AppScreen>
      {part ? <SectionsDrawer part={part} open={drawer} onClose={() => setDrawer(false)} here={here} onSection={toSection} onPart={toPart} anchor={tools} /> : null}
      {sheets}
    </>
  );
}

const styles = StyleSheet.create({
  page: { gap: space.sm },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  find: { gap: space.md },
  all: { alignSelf: 'flex-start' },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center', backgroundColor: color.frame },
});
