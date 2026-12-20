import type { LibraryNoteRow } from '@skillrx/contracts';
import { color, space } from '@skillrx/tokens';
import { AppScreen, BONES, Button, Skeleton, StatusStrip, useAppLayout } from '@skillrx/ui';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Platform, StyleSheet, TextInput, View } from 'react-native';
import { usePageTitle } from '../../nav/usePageTitle';
import { useOnline } from '../../network/useOnline';
import { OFFLINE_LIBRARY, STALE_LIBRARY } from '../../states/copy';
import { LimitContext } from '../limit/LimitContext';
import { holdsForLimit } from '../limit/limitState';
import { useLimitChrome } from '../limit/useLimitChrome';
import { useMeanwhileSubject } from '../useMeanwhileSubject';
import { LibraryHead } from '../LibraryHead';
import { NotePreview } from '../NotePreview';
import { AllPartsRow } from './AllPartsRow';
import { BackToLibrary } from './BackToLibrary';
import { PartOverview } from './PartOverview';
import { CompactHead } from './CompactHead';
import { HeldSection } from './HeldSection';
import { FindArea, submitFind, type InPart } from './FindArea';
import { FoundNote } from './FoundNote';
import { FindField } from './FindField';
import { partFrom, showFrom, showParams } from './params';
import { partItems } from './part';
import { PartBody } from './PartBody';
import { PartTools } from './PartTools';
import { SectionsDrawer } from './SectionsDrawer';
import { countOf, filtered, partTitle, type Show } from './show';
import { useFind } from './useFind';
import { useLibraryPart } from './useBook';
import { useBackCloses } from './useBackCloses';
import { placeIn, usePartJump } from './usePartJump';
import { useSlashFind } from './useSlashFind';

const web = Platform.OS === 'web';
const openNote = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug } });

/**
 * A part of the book on its own page (boards LibPartPhone, LibPartPortrait, LibPartFilteredPhone, LibSections*,
 * LibPartSwitchPhone, LibStates; rules 2 to 8): "‹ Library" with Find in this part and Sections, the part's head and
 * the Show chips (the filter is the page's URL), its list, and the parts on either side. Past its head a compact head
 * holds the tools and the filter. Sections jumps to a section and switches part; `at` in the URL opens at a section,
 * `sections=1` with Sections open. A part opened again this run of the app, or a tablet turned, keeps its section.
 */
export function PartScreen({ wide }: { wide: boolean }) {
  const params = useLocalSearchParams<{ number: string; show?: string; hy?: string; at?: string; note?: string; sections?: string }>();
  const chosen = typeof params.note === 'string' ? params.note : null;
  const number = partFrom(params.number);
  const show = showFrom(params);
  const at = partFrom(params.at);
  const [subject] = useMeanwhileSubject();
  const layout = useAppLayout();
  const two = layout.columns === 2;
  const placeKey = `${subject?.id ?? 'own'}:${number}`;
  const jumper = usePartJump(filtered(show), placeKey);
  const { load, retry, refresh, reload, refreshing, stale } = useLibraryPart(subject?.id ?? null, number ?? -1);
  const online = useOnline();
  const [opened, setOpened] = useState<ReadonlySet<number>>(new Set());
  const [chapterOpen, setChapterOpen] = useState<number | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [here, setHere] = useState<number | null>(null);
  const [finding, setFinding] = useState(false);
  const [query, setQuery] = useState('');
  // Two columns: a note found previews beside Find's results, whichever part it is in (design pass M3).
  const [peek, setPeek] = useState<{ slug: string; part: number } | null>(null);
  const onPeek = (slug: string, p: number) => (peek?.slug === slug ? go(slug) : setPeek({ slug, part: p }));
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const tools = useRef<ComponentRef<typeof View>>(null);
  const compactTools = useRef<ComponentRef<typeof View>>(null);
  // The Sections button that opened the drawer: focus goes back to it.
  const [opener, setOpener] = useState<typeof tools>(tools);
  const [headH, setHeadH] = useState(0);
  // The daily limit (R1-179): the server's meter and Today's count, read together as the part comes into focus; a held
  // note opens the limit sheet. Until the first answer, a part drawn for the first time holds its loading shapes (review
  // H2); one kept from before, or already drawn, stays drawn while the meter is read again (RCA build 4).
  const { nav, sheets, banner, limit } = useLimitChrome(null, () => router.replace('/library'), reload);
  const go = (slug: string) => limit.gate(slug, () => openNote(slug));
  const [drawn, setDrawn] = useState(false);
  const limitHeld = holdsForLimit(load.state === 'ready', limit.known, load.state === 'ready' && !!load.kept, drawn);
  const shownLoad = limitHeld ? ({ state: 'loading' } as const) : load;
  const part = shownLoad.state === 'ready' ? shownLoad.data : null;
  useEffect(() => {
    if (part) setDrawn(true);
  }, [part]);
  const find = useFind(subject?.id ?? null, null, finding ? query : '', number, finding, !!part);
  usePageTitle(part ? partTitle(part) : 'Library');
  const { pick, hy } = show;
  const items = useMemo(() => (part ? partItems(part, { pick, hy }) : []), [part, pick, hy]);
  // Opened at a section (from Find, or Home's link), or where the doctor left it this run: jump once the list is drawn.
  const jumped = useRef<string | null>(null);
  useEffect(() => {
    const key = `${placeKey}:${at}`;
    if (!part || jumped.current === key) return;
    jumped.current = key;
    const to = at ?? placeIn(placeKey);
    if (to !== null) setTimeout(() => void jumper.jump(to), 60);
  }, [part, at, placeKey, jumper]);
  // A tablet turned between one column and two moves the list to another scroller: it keeps its section (rule 7).
  const turned = useRef(two);
  useEffect(() => {
    if (turned.current === two) return;
    turned.current = two;
    const to = placeIn(placeKey);
    if (to !== null) setTimeout(() => void jumper.jump(to), 80);
  }, [two, placeKey, jumper]);
  // "Open Sections" from Find on Home: the part opens with its Sections open.
  useEffect(() => {
    if (!part || params.sections !== '1') return;
    router.setParams({ sections: undefined });
    setTimeout(() => void openSections(tools), 60);
  }, [part, params.sections]);

  // Web: Esc closes the preview back to the part's overview (rule 9).
  useEffect(() => {
    if (Platform.OS !== 'web' || !chosen) return;
    type Key = { key: string };
    type Doc = { addEventListener(t: 'keydown', f: (e: Key) => void): void; removeEventListener(t: 'keydown', f: (e: Key) => void): void };
    const doc = (globalThis as { document?: Doc }).document;
    // Find and Sections take their own Escape first: one Escape closes one thing (rule 9).
    const on = (e: Key) => e.key === 'Escape' && !finding && !drawer && router.setParams({ note: undefined });
    doc?.addEventListener('keydown', on);
    return () => doc?.removeEventListener('keydown', on);
  }, [chosen, finding, drawer]);
  useSlashFind(() => openFind());
  useBackCloses(finding, () => closeFind());

  if (load.state === 'ready' && !load.data) return <Redirect href="/today" />;

  const setShow = (s: Show) => router.setParams({ show: undefined, hy: undefined, ...showParams(s) });
  const back = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/library', params: showParams(show) }));
  const toPart = (n: number) => {
    setDrawer(false);
    router.replace({ pathname: '/library/part/[number]', params: { number: String(n), ...showParams(show) } });
  };
  function openFind() {
    jumper.toTop();
    setFinding(true);
    setTimeout(() => field.current?.focus(), 50);
  }
  function closeFind() {
    setQuery('');
    setPeek(null);
    setFinding(false);
    setChapterOpen(null);
  }
  async function openSections(from: typeof tools) {
    setOpener(from);
    setHere(await jumper.here());
    setDrawer(true);
  }
  const toSection = (n: number) => {
    setDrawer(false);
    closeFind();
    setHere(n);
    setTimeout(() => void jumper.jump(n), 50);
  };
  // Two columns: a row chooses the note the pane shows, replacing the history entry (rule 8); pressed again, it opens.
  const onNote = (n: LibraryNoteRow) => (!two || chosen === n.slug ? go(n.slug) : router.setParams({ note: n.slug }));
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
  const inPart: InPart | undefined = part
    ? {
        number: part.number,
        onSection: toSection,
        onSections: () => {
          closeFind();
          void openSections(tools);
        },
        onTop: () => {
          closeFind();
          jumper.toTop();
        },
      }
    : undefined;
  const pane = searching && peek ? <FoundNote subject={subject?.id ?? null} part={peek.part} slug={peek.slug} onClose={() => setPeek(null)} /> : part ? note ? <NotePreview note={note} onOpen={() => go(note.slug)} onClose={unchoose} limit={limit.preview(note.slug)} /> : <PartOverview part={part} onToday={go} onSection={toSection} /> : shownLoad.state === 'loading' ? <Skeleton bones={BONES.library} label="Loading the part" gap={space.lg} /> : <View />;
  // The list's column: the whole column on one, the left pane on two, whose top in the apps is under the page's head.
  const column = two ? (layout.contentWidth - space.xxl) / 2 : layout.contentWidth;
  const columnTop = two && !web ? layout.top + headH + space.xl : 0;
  const compact = part && jumper.compact && !finding ? <CompactHead title={partTitle(part)} show={show} count={countOf(part.counts, show)} onBack={back} onFind={openFind} onSections={() => void openSections(compactTools)} onClear={() => setShow({ pick: 'all', hy: false })} sections={sections} anchor={compactTools} two={two} /> : null;
  // The apps hold the head of the section under the top over the list (the web's heads stick by themselves).
  const held = !web && part && !searching && jumper.stuck !== null ? <HeldSection items={items} number={jumper.stuck} two={two} top={columnTop + (compact ? jumper.under : 0)} /> : null;
  return (
    <LimitContext.Provider value={limit.rows}>
      <AppScreen
        nav={nav}
        header={
          two ? (
            <View onLayout={(e) => setHeadH(e.nativeEvent.layout.height)}>
              <LibraryHead strip={strip} onRefresh={refresh} line={part ? `${part.book.shortLabel} · ${part.own ? `your ${part.subject.name} textbook` : part.subject.name}` : null} meanwhile={null} />
            </View>
          ) : strip ? (
            <StatusStrip text={strip.line} action={{ label: strip.action, onPress: refresh }} />
          ) : undefined
        }
        aside={two ? pane : undefined}
        refreshing={refreshing}
        onRefresh={refresh}
        // packages/ui resolves its own copy of react-native's types: the same ScrollView at run time.
        scrollRef={jumper.scroll as never}
        onScroll={jumper.onScroll}
        overlay={
          held || compact || banner ? (
            <>
              {banner}
              {held}
              {compact ? (
                <View style={[styles.overlay, { top: columnTop, paddingHorizontal: layout.gutter }, two ? null : styles.cover]}>
                  <View style={{ width: layout.contentWidth }}>
                    <View style={{ width: column }}>{compact}</View>
                  </View>
                </View>
              ) : null}
            </>
          ) : undefined
        }
      >
        <View style={styles.page}>
          <View style={styles.top}>
            {two && part ? <AllPartsRow number={part.number} title={partTitle(part)} onBack={back} /> : <BackToLibrary onPress={back} />}
            {part ? <PartTools ref={tools} sections={sections} onFind={openFind} onSections={() => void openSections(tools)} /> : null}
          </View>
          {finding && part ? (
            <View style={styles.find}>
              <FindField ref={field} value={query}
                onChange={(q) => {
                  setQuery(q);
                  setPeek(null);
                }} active onFocus={() => undefined} onCancel={closeFind} onSubmit={() => submitFind(find, query, setChapterOpen, two, inPart, onPeek, limit.gate)} placeholder={`Find in ${partTitle(part)}`} />
              {searching ? (
                <>
                  <FindArea query={query} book={part.book.shortLabel} parts={[]} find={find} chapter={chapterOpen} onChapter={setChapterOpen} here={inPart} wide={two} peeked={two ? (peek?.slug ?? null) : null} onPeek={onPeek} />
                  <Button variant="link" label={`Search all of ${part.book.shortLabel}`} onPress={() => router.push({ pathname: '/library', params: { q: query } })} style={styles.all} />
                </>
              ) : null}
            </View>
          ) : null}
          {searching ? null : (
            <PartBody
              number={number}
              load={shownLoad}
              retry={retry}
              show={show}
              setShow={setShow}
              wide={wide}
              items={items}
              opened={opened}
              onRun={toggleRun}
              onNote={onNote}
              onToday={go}
              chapter={searching ? null : chapterOpen}
              onChapter={setChapterOpen}
              onPart={toPart}
              headRef={jumper.headRef}
              onListLayout={jumper.onListLayout}
              stick={jumper.under}
              two={two}
              selected={chosen}
              banner={limit.banner(two || layout.layoutClass === 'phone')}
            />
          )}
        </View>
      </AppScreen>
      {part ? <SectionsDrawer part={part} open={drawer} onClose={() => setDrawer(false)} here={here} onSection={toSection} onPart={toPart} anchor={opener} /> : null}
      {sheets}
    </LimitContext.Provider>
  );
}

const styles = StyleSheet.create({
  page: { gap: space.sm },
  top: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  find: { gap: space.md },
  all: { alignSelf: 'flex-start' },
  overlay: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  // One column: the gutters beside the head are covered too. Two: the pane beside it stays in view.
  cover: { backgroundColor: color.frame },
});
