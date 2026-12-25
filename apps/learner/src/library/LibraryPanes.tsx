import type { LibraryNoteRow } from '@skillrx/contracts';
import { color, space } from '@skillrx/tokens';
import { PaneScreen, useLibraryLayout, type Pane } from '@skillrx/ui';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, StyleSheet, View, type ScrollView } from 'react-native';
import { FindArea } from './book/FindArea';
import { submitFind } from './book/findOpen';
import { HomeParts } from './book/HomeParts';
import { OpenPage } from './book/OpenPage';
import { bookParam, partFrom } from './book/params';
import { PartBody } from './book/PartBody';
import { PartsHead } from './book/PartsHead';
import { SavedLink } from './book/SavedLink';
import { SectionsDrawer } from './book/SectionsDrawer';
import { useLibraryPart } from './book/useBook';
import { usePartPlace } from './book/usePartPlace';
import { partTitle } from './book/show';
import { usePageTitle } from '../nav/usePageTitle';
import { STALE_LIBRARY } from '../states/copy';
import { BookNames } from './BookNames';
import { BookRail } from './BookRail';
import { FindBox } from './FindBox';
import { LibraryBones } from './LibraryBones';
import { LibraryPhone } from './LibraryPhone';
import { LibraryStates } from './LibraryStates';
import { LibraryStrip } from './LibraryStrip';
import { LimitContext } from './limit/LimitContext';
import { holdsForLimit } from './limit/limitState';
import { MeanwhileLine } from './MeanwhileLine';
import { NotesHead } from './NotesHead';
import { ResumeBar } from './ResumeBar';
import { ResumeBlock } from './ResumeBlock';
import { leadsWithNote } from './shelf';
import { useHomePage } from './useHomePage';

const web = Platform.OS === 'web';
/** A part this far down the list or less is in view without scrolling, on every window the panes have. */
const PARTS_IN_VIEW = 400;

/**
 * The Library in panes that fill the window and scroll apart (ADR-0035 §1; boards LibraryUpright, LibrarySide,
 * LibraryUltraSide, LibraryWeb). The parts at the left and the open part's notes beside them; upright, the note she left
 * open leads over both; on its side and on the web the third pane is that note itself, or the one chosen in the list.
 * `number`: the part its address names (/library/part/5); on /library the part and the note are the page's `part` and
 * `note`, and it starts at the part of the note it leads with. Changing part or note never leaves the page.
 */
export function LibraryPanes({ number: named }: { number?: number }) {
  const l = useLibraryLayout();
  const three = l.panes === 3;
  const rereadPart = useRef<() => void>(() => undefined);
  const params = useLocalSearchParams<{ part?: string; note?: string; at?: string; sections?: string }>();
  const partsScroll = useRef<ComponentRef<typeof ScrollView>>(null);
  // The open part is in view when the book's list is first drawn; after that the list is hers to scroll.
  const partShown = useRef(false);
  // The book changes (another chosen, a goal switched, a subject opened or left): the part and note open were the other's.
  const page = useHomePage(named === undefined, (slug) => {
    partShown.current = false;
    partsScroll.current?.scrollTo({ y: 0, animated: false });
    if (named !== undefined) return router.replace({ pathname: '/library', params: bookParam(slug) });
    router.setParams({ book: slug ?? undefined, part: undefined, note: undefined, at: undefined });
    if (slug === null) rereadPart.current();
  });
  const { books, slug: bookSlug, at, book: home, lead, finding, find, show, setShow, limit, open } = page;
  const number = named ?? partFrom(params.part) ?? lead?.part ?? home?.parts.find((p) => p.counts.notes > 0)?.number ?? null;
  const own = useLibraryPart(at, number);
  rereadPart.current = own.retry;
  // Until the limit is known the notes hold their loading shapes, so none is drawn open and then held (R1-179 review H2).
  const shown = holdsForLimit(own.load.state === 'ready', limit.known) ? ({ state: 'loading' } as const) : own.load;
  const part = shown.state === 'ready' ? shown.data : null;
  const [headH, setHeadH] = useState(0);
  const place = `${at ?? 'own'}:${number}`;
  // The web's head is stuck inside the list's own scroller; the apps' stands over it.
  const jumper = usePartPlace({ under: web ? headH : 0, place, at: partFrom(params.at), open: three ? (params.note ?? lead?.slug ?? null) : null, ready: !!part && headH > 0, away: finding.searching, shape: `panes-${l.panes}` });
  const [drawer, setDrawer] = useState(false);
  const [here, setHere] = useState<number | null>(null);
  const tools = useRef<ComponentRef<typeof View>>(null);
  const showPart = useCallback((y: number) => {
    if (partShown.current) return;
    partShown.current = true;
    if (y > PARTS_IN_VIEW) partsScroll.current?.scrollTo({ y: y - PARTS_IN_VIEW / 2, animated: false });
  }, []);
  const { here: whereNow, goTo } = jumper;
  const openSections = useCallback(async () => {
    setHere(await whereNow());
    setDrawer(true);
  }, [whereNow]);
  useEffect(() => {
    if (!part || params.sections !== '1') return;
    router.setParams({ sections: undefined });
    setTimeout(() => void openSections(), 60);
  }, [part, params.sections, openSections]);
  const inUrl = useCallback((n: number) => ({ ...(named === undefined ? { part: String(n) } : { number: String(n) }), ...bookParam(bookSlug) }), [named, bookSlug]);
  const chosen = typeof params.note === 'string' ? params.note : null;
  const openRow = useRef(open);
  openRow.current = open;
  // Beside the open note a row shows its note there; pressed again (or with no such pane) it opens, through the gate.
  const showing = useRef<string | null>(null);
  const onNote = useCallback((n: LibraryNoteRow) => (!three || showing.current === n.slug ? openRow.current(n.slug) : router.setParams({ note: n.slug, ...inUrl(n.part) })), [three, inUrl]);

  const listed = home?.parts.find((p) => p.number === number) ?? null;
  usePageTitle(named !== undefined && listed ? partTitle(listed) : 'Library');

  if (page.unset) return <Redirect href="/today" />;
  // Nothing to put in panes: a failure, or a subject whose notes are on the way. With several books the panes stay, the
  // other book one press away, and the notes' pane says which one did not load.
  const failed = !home && page.load.state === 'failed' && books.length > 0;
  if (!home && page.load.state !== 'loading' && !failed) return <LibraryPhone page={page} />;

  const rowOf = (slug: string | null | undefined): LibraryNoteRow | null => (slug ? (part?.chapters.flatMap((c) => c.notes).find((n) => n.slug === slug) ?? (home?.continue?.slug === slug ? home.continue : null)) : null);
  const note = rowOf(chosen) ?? (chosen && !part ? null : (rowOf(lead?.slug) ?? part?.chapters.flatMap((c) => c.notes)[0] ?? null));
  showing.current = note?.slug ?? null;
  const toPart = (n: number, section?: number) => {
    setDrawer(false);
    // Found in the part already open: its section, once the list is back.
    if (section && n === number) goTo(section);
    finding.cancel();
    if (section && n === number) return;
    router.setParams({ note: undefined, at: section ? String(section) : undefined, ...inUrl(n) });
  };
  const toSection = (n: number) => {
    setDrawer(false);
    setHere(n);
    goTo(n);
  };
  const choose = three ? (slug: string, n: number) => (showing.current === slug ? open(slug) : router.setParams({ note: slug, at: undefined, ...inUrl(n) })) : undefined;
  // Found in another of the subject's books: the page changes to that book, at that part.
  const toOther = (slug: string, n: number, section?: number) => {
    page.setBook(slug);
    finding.cancel();
    const to = { book: slug, at: section ? String(section) : undefined };
    if (named === undefined) router.setParams({ ...to, note: undefined, part: String(n) });
    else router.replace({ pathname: '/library', params: { book: slug, part: String(n), ...(section ? { at: String(section) } : null) } });
  };
  const submit = () => submitFind(finding, find, { onPeek: choose, gate: limit.gate, onPart: toPart }, books);
  const toSaved = () => (named === undefined ? router.setParams({ view: 'saved', part: undefined, note: undefined, at: undefined, show: undefined, hy: undefined, short: undefined, q: undefined }) : router.push({ pathname: '/library', params: { view: 'saved' } }));
  const g = l.gutter;
  const findRow = (placeholder: string, gutter: number) => (
    <View style={[styles.find, { paddingLeft: gutter, paddingRight: gutter - 4 }]}>
      <FindBox find={finding} onSubmit={submit} placeholder={placeholder} />
      <SavedLink onPress={toSaved} />
    </View>
  );
  const retry = () => {
    page.retry();
    own.retry();
  };
  const refresh = () => {
    page.refresh();
    own.refresh();
  };
  const about = (
    <>
      <LibraryStrip strip={page.strip ?? (own.stale ? STALE_LIBRARY : null)} onPress={refresh} gutter={three ? g.notes : g.page} />
      {page.away ? <MeanwhileLine name={home?.subject.name ?? page.away.name} onBack={() => page.setSubject(null)} gutter={three ? g.notes : g.page} /> : null}
    </>
  );
  const resume = () => lead && open(lead.slug);
  const panes: Pane[] = [
    {
      key: 'parts',
      label: 'Parts of the book',
      width: l.partsWidth,
      ground: color.frame,
      scrollRef: partsScroll as never,
      head: !books.length ? <PartsHead book={home?.subject.textbook ?? null} counts={home?.counts ?? null} gutter={g.parts} /> : three ? <BookRail books={books} chosen={bookSlug} onBook={page.setBook} gutter={g.parts} /> : <View style={styles.start} />,
      children: failed ? null : home ? <HomeParts key={bookSlug} home={home} show={show} chosen={number} onPart={toPart} gutter={g.parts} onChosenAt={showPart} /> : <LibraryBones kind="parts" label="Loading the parts" gutter={g.parts} />,
    },
    {
      key: 'notes',
      label: 'Notes',
      width: l.notesWidth || undefined,
      ground: color.surface,
      // packages/ui resolves its own copy of react-native's types: the same ScrollView at run time.
      scrollRef: jumper.scroll as never,
      onScroll: jumper.onScroll,
      head: (
        <View onLayout={(e) => setHeadH(e.nativeEvent.layout.height)}>
          {three ? findRow('Find', g.notes) : null}
          {three ? about : null}
          {finding.searching || failed ? null : <NotesHead part={listed} show={show} onShow={setShow} gutter={g.notes} sections={!!part?.sections.length} onSections={part ? () => void openSections() : undefined} anchor={tools} />}
        </View>
      ),
      children:
        finding.searching && (home || bookSlug) ? (
          <FindArea finding={finding} book={page.name ?? home?.subject.textbook ?? ''} slug={bookSlug} books={books} parts={home?.parts} find={find} onOther={toOther} peeked={three ? (note?.slug ?? null) : null} onPeek={choose} onPart={toPart} />
        ) : failed ? (
          <LibraryStates page={{ ...page, retry }} gutter={g.notes} />
        ) : (
          <>
            {three ? null : limit.banner(g.notes)}
            <PartBody
              key={place}
              load={shown}
              retry={own.retry}
              onLibrary={() => router.replace({ pathname: '/library', params: bookParam(bookSlug) })}
              show={show}
              setShow={setShow}
              onNote={onNote}
              onSlug={(slug) => open(slug)}
              onPart={toPart}
              headRef={jumper.headRef}
              onListLayout={jumper.onListLayout}
              rowRef={jumper.rowRef}
              selected={three ? (note?.slug ?? null) : undefined}
              gutter={g.notes}
            />
          </>
        ),
    },
  ];
  if (three)
    panes.push({
      key: `page-${note?.slug ?? ''}`,
      label: 'The open note',
      ground: color.page,
      children: (
        <View style={[styles.page, { paddingHorizontal: g.page }]}>
          {note && limit.known ? <OpenPage note={note} kicker={note.slug === home?.continue?.slug ? 'Continue reading' : note.state === 'today' ? 'Today’s note' : null} onOpen={(at) => open(note.slug, at)} limit={limit.rows.preview(note.slug)} /> : failed || shown.state === 'failed' ? null : <LibraryBones kind="page" label="Loading the note" />}
        </View>
      ),
    });
  const top = three ? undefined : (
    <View>
      {findRow('Find a chapter, topic or number', g.page)}
      {books.length && !finding.searching ? <BookNames books={books} chosen={bookSlug} onBook={page.setBook} kind="wide" gutter={g.page} /> : null}
      {about}
      {finding.searching || failed ? null : lead ? l.lead === 'block' ? <ResumeBlock lead={lead} onPress={resume} gutter={g.page} wide level={2} /> : <ResumeBar lead={lead} onPress={resume} gutter={g.page} /> : home || (page.shelfBook && !leadsWithNote(page.shelfBook)) ? null : l.lead === 'block' ? <LibraryBones kind="block" label="Loading the Library" gutter={g.page} /> : null}
    </View>
  );
  return (
    <LimitContext.Provider value={limit.rows}>
      <PaneScreen panes={panes} main="notes" top={top} nav={page.nav} overlay={page.banner} refreshing={page.refreshing || own.refreshing} onRefresh={refresh} />
      {part ? <SectionsDrawer part={part} open={drawer} onClose={() => setDrawer(false)} here={here} onSection={toSection} onPart={toPart} anchor={tools} card /> : null}
      {page.sheets}
    </LimitContext.Provider>
  );
}

const styles = StyleSheet.create({
  find: { flexDirection: 'row', alignItems: 'center', gap: space.md, paddingTop: 14, paddingBottom: 6 },
  page: { paddingTop: 34 },
  start: { height: 6 },
});
