import { color, font, space, type } from '@skillrx/tokens';
import { AppScreen, Button } from '@skillrx/ui';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { usePageTitle } from '../../nav/usePageTitle';
import { useOnline } from '../../network/useOnline';
import { OFFLINE_LIBRARY, STALE_LIBRARY } from '../../states/copy';
import { FindBox } from '../FindBox';
import { LibraryStrip } from '../LibraryStrip';
import { LimitContext } from '../limit/LimitContext';
import { holdsForLimit } from '../limit/limitState';
import { useLimitChrome } from '../limit/useLimitChrome';
import { useFinding } from '../useFinding';
import { useHeldHead } from '../useHeldHead';
import { useLibraryPlace } from '../useLibraryPlace';
import { FindArea } from './FindArea';
import { type InPart, partOpener, submitFind } from './findOpen';
import { HeldTwin } from './HeldTwin';
import { useFocusBack } from './useFocusBack';
import { bookFrom, bookParam, partFrom, showChange, showFrom, showParams } from './params';
import { PART_BAR, PartBar } from './PartBar';
import { PartBody } from './PartBody';
import { SectionsDrawer } from './SectionsDrawer';
import { partLine, partTitle, type Show } from './show';
import { SHOW_TABS_HEIGHT, ShowTabs } from './ShowTabs';
import { useFind } from './useFind';
import { useLibraryPart } from './useBook';
import { usePartPlace } from './usePartPlace';

/**
 * A part of the book on its own page (boards PartPhone, PartPhoneShort, LibraryPhoneLimit, StatePartNone): back, Find in
 * this part and Sections over its name and how much is read, the filter (the page's URL), then its sections and notes
 * edge to edge. Past its name the bar takes the name, and stays with the filter over the list. `at` in the URL opens at a
 * section, `sections=1` with Sections open.
 */
export function PartPhone() {
  const params = useLocalSearchParams<{ number: string; show?: string; hy?: string; short?: string; at?: string; sections?: string; book?: string }>();
  const number = partFrom(params.number);
  const show = showFrom(params);
  // The book its address names, else the one chosen in this run of the app (a subject with several).
  const { at, slug: asked, books } = useLibraryPlace(bookFrom(params.book));
  const { load, retry, refresh, reload, refreshing, stale } = useLibraryPart(at, number ?? -1);
  const online = useOnline();
  const [drawer, setDrawer] = useState(false);
  const findButton = useRef<ComponentRef<typeof View>>(null);
  const heldFind = useRef<ComponentRef<typeof View>>(null);
  const twin = useRef<ComponentRef<typeof View>>(null);
  const [here, setHere] = useState<number | null>(null);
  const tools = useRef<ComponentRef<typeof View>>(null);
  const heldTools = useRef<ComponentRef<typeof View>>(null);
  // The Sections button that opened the drawer: focus goes back to it.
  const [opener, setOpener] = useState<typeof tools>(tools);
  // The daily limit (R1-179): until the limit is known the part holds its loading shapes (review H2), and a part opened
  // again draws its kept page at once only while the shared last meter still holds (RCA build 4 fixes, HIGH-1).
  const { nav, sheets, banner, limit } = useLimitChrome(null, () => router.replace('/library'), reload);
  const shown = holdsForLimit(load.state === 'ready', limit.known) ? ({ state: 'loading' } as const) : load;
  const part = shown.state === 'ready' ? shown.data : null;
  // An address with no book opens the server's choice; its links name the book it turned out to be.
  const slug = asked ?? (part && books.some((b) => b.slug === part.book.slug) ? part.book.slug : null);
  const place = `${at ?? 'own'}:${number}`;
  const finding = useFinding();
  const jumper = usePartPlace({ under: PART_BAR + SHOW_TABS_HEIGHT, place, at: partFrom(params.at), ready: !!part, away: finding.finding, shape: 'phone' });
  const head = useHeldHead(PART_BAR);
  const find = useFind(at, null, finding.finding ? finding.query : '', number, finding.finding, !!part);
  useFocusBack(finding.finding, heldFind, findButton);
  usePageTitle(part ? partTitle(part) : 'Library');
  const openSections = async (from: typeof tools) => {
    setOpener(from);
    setHere(await jumper.here());
    setDrawer(true);
  };
  // "Open Sections" from Find on Home: the part opens with its Sections open.
  useEffect(() => {
    if (!part || params.sections !== '1') return;
    router.setParams({ sections: undefined });
    setTimeout(() => void openSections(tools), 60);
  }, [part, params.sections]);
  const { gate } = limit;
  const onNote = useMemo(() => (n: { slug: string }) => gate(n.slug, () => router.push({ pathname: '/topic/[slug]', params: { slug: n.slug } })), [gate]);
  if (load.state === 'ready' && !load.data) return <Redirect href="/today" />;

  const setShow = (s: Show) => router.setParams(showChange(s));
  const back = () => (router.canGoBack() ? router.back() : router.replace({ pathname: '/library', params: { ...bookParam(slug), ...showParams(show) } }));
  const toPart = (n: number) => {
    setDrawer(false);
    router.replace({ pathname: '/library/part/[number]', params: { number: String(n), ...bookParam(slug), ...showParams(show) } });
  };
  const toSection = (n: number) => {
    setDrawer(false);
    setHere(n);
    jumper.goTo(n);
    finding.cancel();
  };
  const inPart: InPart | undefined = part
    ? {
        number: part.number,
        onSection: toSection,
        onSections: () => {
          finding.cancel();
          void openSections(tools);
        },
        onTop: () => {
          jumper.goTo(0);
          finding.cancel();
        },
      }
    : undefined;
  // With several books the part is named by its own; the subject's textbook is the first one's.
  const book = part ? (slug ? part.book.title : part.subject.textbook) : '';
  const strip = !part ? null : !online ? OFFLINE_LIBRARY : stale ? STALE_LIBRARY : null;
  const sections = !!part && part.sections.length > 0;
  const held = head.held && !!part && !finding.finding;
  const tabs = part && part.counts.notes > 0 ? <ShowTabs show={show} onShow={setShow} /> : null;
  return (
    <LimitContext.Provider value={limit.rows}>
      <AppScreen
        edge
        nav={nav}
        refreshing={refreshing}
        onRefresh={refresh}
        // packages/ui resolves its own copy of react-native's types: the same ScrollView at run time.
        scrollRef={jumper.scroll as never}
        onScroll={(e) => {
          head.onScroll(e);
          jumper.onScroll(e);
        }}
        overlay={
          <>
            {held && part ? (
              <View style={styles.held}>
                <HeldTwin twin={twin}>
                <PartBar title={partTitle(part)} onBack={back} onFind={finding.open} onSections={() => void openSections(heldTools)} sections={sections} anchor={heldTools} findRef={heldFind} />
                {tabs}
                </HeldTwin>
              </View>
            ) : null}
            {banner}
          </>
        }
      >
        <View onLayout={head.onHead}>
          <PartBar title={null} onBack={back} onFind={finding.open} onSections={part ? () => void openSections(tools) : undefined} sections={sections} anchor={tools} findRef={findButton} />
          {part ? (
            <View style={styles.head}>
              <Text accessibilityRole="header" aria-level={1} style={styles.title}>{partTitle(part)}</Text>
              <Text style={styles.line}>{partLine(part.number, part.counts)}</Text>
            </View>
          ) : null}
          <LibraryStrip strip={strip} onPress={refresh} />
          {part && !finding.finding ? limit.banner() : null}
        </View>
        {finding.finding && part ? (
          <View>
            <View style={styles.find}>
              <FindBox find={finding} onSubmit={() => submitFind(finding, find, { here: inPart, gate, onPart: partOpener(slug) })} placeholder={`Find in ${partTitle(part)}`} />
            </View>
            {finding.searching ? (
              <>
                <FindArea finding={finding} book={book} slug={slug} parts={[]} find={find} here={inPart} />
                <Button variant="link" label={`Search all of ${book}`} onPress={() => router.push({ pathname: '/library', params: { q: finding.query, ...bookParam(slug) } })} style={styles.all} />
              </>
            ) : null}
          </View>
        ) : null}
        {finding.searching ? null : (
          <>
            <View ref={twin} style={held ? styles.under : null} aria-hidden={held} accessibilityElementsHidden={held} importantForAccessibility={held ? 'no-hide-descendants' : 'auto'}>
              {finding.finding ? null : tabs}
            </View>
            <PartBody
              key={place}
              load={shown}
              retry={retry}
              onLibrary={() => router.replace({ pathname: '/library', params: bookParam(slug) })}
              show={show}
              setShow={setShow}
              onNote={onNote}
              onSlug={(slug) => onNote({ slug })}
              onPart={toPart}
              headRef={jumper.headRef}
              onListLayout={jumper.onListLayout}
            />
          </>
        )}
      </AppScreen>
      {part ? <SectionsDrawer part={part} open={drawer} onClose={() => setDrawer(false)} here={here} onSection={toSection} onPart={toPart} anchor={opener} card={false} /> : null}
      {sheets}
    </LimitContext.Provider>
  );
}

const styles = StyleSheet.create({
  head: { paddingHorizontal: 20, paddingBottom: space.sm },
  title: { fontFamily: font.headingBold, fontSize: type.display.size, lineHeight: type.display.line, letterSpacing: -0.6, color: color.ink },
  line: { marginTop: 2, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  held: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: color.surface },
  under: { visibility: 'hidden' } as object,
  find: { flexDirection: 'row', paddingHorizontal: 20, paddingVertical: space.sm },
  all: { alignSelf: 'flex-start', marginLeft: space.md },
});
