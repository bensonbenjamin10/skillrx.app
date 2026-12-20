import { color, font, space, type } from '@skillrx/tokens';
import { AppScreen, StatePanel, useAppLayout } from '@skillrx/ui';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import { usePageTitle } from '../nav/usePageTitle';
import { useOnline } from '../network/useOnline';
import { OFFLINE_LIBRARY, STALE_LIBRARY } from '../states/copy';
import { useAppChrome } from '../today/useAppChrome';
import { filterEmpty } from './book/empty';
import { FindArea, submitFind } from './book/FindArea';
import { FindField } from './book/FindField';
import { FoundNote } from './book/FoundNote';
import { HomeParts } from './book/HomeParts';
import { showFrom, showParams } from './book/params';
import { ShowChips } from './book/ShowChips';
import { StandPane, type StandRow } from './book/StandPane';
import { continueText, countOf, homeEyebrow, homeTally, type Show } from './book/show';
import { useLibraryHome } from './book/useBook';
import { useBackCloses } from './book/useBackCloses';
import { useFind } from './book/useFind';
import { useSlashFind } from './book/useSlashFind';
import { ContinueCard } from './ContinueCard';
import { LibraryHead } from './LibraryHead';
import { LibrarySwitch } from './LibrarySwitch';
import { LibraryStates } from './LibraryStates';
import { useMeanwhileSubject } from './useMeanwhileSubject';
import { useTabBack } from './useTabBack';
import { LimitContext } from './limit/LimitContext';
import { useLibraryLimit } from './limit/useLibraryLimit';
import { homeWay } from './book/noteWays';

const open = (slug: string) => router.push({ pathname: '/topic/[slug]', params: { slug } });

/**
 * The Library at full-book scale, Home (boards LibHomePhone, LibHomeHighYieldPhone, LibHomePortrait, LibStates; rules 1,
 * 2, 6 and 8): the book's numbered parts with how much of each is read, the note to carry on with on top, and the Show
 * chips (the parts re-count under a filter, which is the page's URL and comes with the doctor into a part). A subject
 * with no notes yet says so and offers the one that has some; that subject is remembered while the app runs, with a
 * way back. Every number is the server's.
 */
export function LibraryScreen() {
  const [subject, setSubject] = useMeanwhileSubject();
  const { load, retry, refresh, reload, refreshing, stale } = useLibraryHome(subject?.id ?? null);
  const online = useOnline();
  const layout = useAppLayout();
  const params = useLocalSearchParams<{ show?: string; hy?: string; q?: string }>();
  const show = showFrom(params);
  const name = load.state === 'ready' ? load.data.name : null;
  // "Search all of Harrison's" from a part's Find arrives with its words.
  const [query, setQuery] = useState(() => (typeof params.q === 'string' ? params.q : ''));
  const [finding, setFinding] = useState(false);
  const [chapter, setChapter] = useState<number | null>(null);
  // Two columns: the note found that previews beside Find's results (design pass M3).
  const [peek, setPeek] = useState<{ slug: string; part: number } | null>(null);
  // Tapped again, the previewed note opens, as a chosen row does in a part (rule 8).
  const onPeek = (slug: string, part: number) => (peek?.slug === slug ? go(slug) : setPeek({ slug, part }));
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const loaded = load.state === 'ready' ? load.data.home : null;
  const find = useFind(subject?.id ?? null, loaded?.contentsHash ?? null, query, null, finding, !!loaded?.book);
  // Web: "/" focuses Find (rule 9).
  useSlashFind(() => field.current?.focus());
  // The daily limit (R1-179 follow-up): Home lists parts, so it draws no panel, but every way into a note from it
  // (Continue reading, Find's rows, hits and chapter card, the pane's notes) goes through a part's gate: at the limit
  // the limit sheet opens at once and the note never loads; until the meter and Today have answered, a tap waits.
  const reloadLimit = useRef<() => void>(() => undefined);
  const { nav, sheets, banner, openLimit } = useAppChrome('library', name, () => {
    setSubject(null);
    retry();
  }, () => {
    // A plan bought here: the meter, and the rows' `metered` (R1-186), are read again.
    reloadLimit.current();
    reload();
  });
  const limit = useLibraryLimit(openLimit);
  reloadLimit.current = limit.reload;
  const go = (slug: string) => limit.gate(slug, () => open(slug));
  useTabBack();
  // Android's Back closes Find before it leaves the Library (rule 8); added after the tab's own, so it runs first.
  useBackCloses(finding || query.trim().length > 0, () => cancel());
  usePageTitle('Library');

  const data = load.state === 'ready' ? load.data : null;
  // Onboarding is not finished: Today decides where the doctor goes.
  if (data && !data.home) return <Redirect href="/today" />;
  const home = data?.home?.book ? data.home : null;
  const toOwn = subject ? () => setSubject(null) : undefined;
  const setShow = (s: Show) => router.setParams({ show: undefined, hy: undefined, ...showParams(s) });
  const toPart = (n: number) => router.push({ pathname: '/library/part/[number]', params: { number: String(n), ...showParams(show) } });
  const strip = !home ? null : !online ? OFFLINE_LIBRARY : stale ? STALE_LIBRARY : null;

  const two = layout.columns === 2;
  const header = (
    <LibraryHead
      strip={strip}
      onRefresh={refresh}
      // The book's line under "Library" wherever there is room for it: upright tablets too (design pass L2).
      line={layout.layoutClass !== 'phone' && home ? `${home.book!.shortLabel} · ${home.own ? `your ${home.subject.name} textbook` : home.subject.name}` : null}
      meanwhile={subject && toOwn ? { name: home?.subject.name ?? subject.name, onBack: toOwn } : null}
      switcher={<LibrarySwitch saved={false} onPick={() => router.setParams({ view: 'saved', show: undefined, hy: undefined, q: undefined })} />}
    />
  );

  if (!home) {
    const coming = data?.home ?? undefined;
    return (
      <>
        <AppScreen nav={nav} header={header} overlay={banner}>
          <LibraryStates
            failure={load.state === 'failed' ? load.failure : null}
            onRetry={retry}
            coming={coming}
            onElsewhere={coming?.elsewhere ? () => setSubject({ id: coming.elsewhere!.id, name: coming.elsewhere!.name }) : undefined}
          />
        </AppScreen>
        {sheets}
      </>
    );
  }

  const wide = layout.layoutClass !== 'phone';
  // On two columns a note opens in its part, chosen beside the list (rule 8: the part's URL names it).
  const choose = (slug: string, part: number) => router.push({ pathname: '/library/part/[number]', params: { number: String(part), note: slug } });
  const toNote = (slug: string, part: number | null) => {
    const way = homeWay(slug, part, two);
    if (way.to === 'choose') choose(way.slug, way.part);
    else go(slug);
  };
  const more = (slugs: string[]): StandRow[] => {
    const c = find.contents;
    if (!c) return [];
    return slugs.flatMap((slug) => {
      const n = c.notes.find((x) => x.slug === slug);
      const ch = n ? c.chapters.find((x) => x.number === n.chapter) : undefined;
      return n && ch ? [{ slug, title: n.title, part: ch.part, chapter: ch.number, minutes: find.stateOf(slug).minutes }] : [];
    });
  };
  const partOfNote = (slug: string): number | null => home.stand.first.find((n) => n.slug === slug)?.part ?? (home.today?.slug === slug ? home.today.part : null) ?? more([slug])[0]?.part ?? null;
  const c = home.counts;
  function cancel() {
    setQuery('');
    setPeek(null);
    setFinding(false);
    if (params.q) router.setParams({ q: undefined });
    field.current?.blur();
  }
  const submit = () => submitFind(find, query, setChapter, two, undefined, onPeek, limit.gate);
  const searching = query.trim().length > 0;
  const matching = home.parts.filter((p) => countOf(p.counts, show) > 0).length;
  const empty = filterEmpty(c, show, null, null, !!home.today);
  const carry = home.continue;
  return (
    <LimitContext.Provider value={limit.rows}>
      <AppScreen
        nav={nav}
        header={header}
        overlay={banner}
        refreshing={refreshing}
        onRefresh={refresh}
        aside={
          two && peek && query.trim() ? (
            <FoundNote subject={subject?.id ?? null} part={peek.part} slug={peek.slug} onClose={() => setPeek(null)} />
          ) : two ? (
            <StandPane
              home={home}
              more={more}
              onNote={(slug) => toNote(slug, partOfNote(slug))}
            />
          ) : undefined
        }
      >
        <View style={styles.list}>
          <FindField ref={field} value={query}
                onChange={(q) => {
                  setQuery(q);
                  setPeek(null);
                }} active={finding || searching} onFocus={() => setFinding(true)} onCancel={cancel} onSubmit={submit} placeholder="Find a chapter, topic or number" />
          {searching ? <FindArea query={query} book={home.book!.shortLabel} parts={home.parts} find={find} chapter={chapter} onChapter={setChapter} wide={two} peeked={two ? (peek?.slug ?? null) : null} onPeek={onPeek} /> : null}
          {searching ? null : carry ? <ContinueCard title={carry.title} line={continueText(carry)} onPress={() => toNote(carry.slug, null)} /> : null}
          {searching ? null : <ShowChips show={show} onShow={setShow} counts={wide ? c : undefined} />}
          {searching ? null : empty ? (
            <StatePanel
              level={2}
              announce="status"
              title={empty.title}
              body={empty.body ?? undefined}
              actions={[{ label: empty.action.label, onPress: () => (empty.action.today && home.today ? toNote(home.today.slug, null) : setShow(empty.action.show)), kind: 'secondary' }]}
            />
          ) : (
            <View style={styles.parts}>
              <View style={styles.eyebrowRow}>
                <Text style={styles.eyebrow}>{homeEyebrow(home.book!.shortLabel, home.parts.length, matching, show).toUpperCase()}</Text>
                <Text style={styles.tally}>{homeTally(c, show)}</Text>
              </View>
              <HomeParts home={home} show={show} onPart={toPart} />
            </View>
          )}
        </View>
      </AppScreen>
      {sheets}
    </LimitContext.Provider>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.lg },
  parts: { gap: space.sm },
  eyebrowRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space.md },
  eyebrow: { flexShrink: 1, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, letterSpacing: 0.6, color: color.tealText },
  tally: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
});
