import { color, font, space, type } from '@skillrx/tokens';
import { AppScreen, Button, StatePanel, StatusStrip, useAppLayout } from '@skillrx/ui';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Platform, StyleSheet, Text, TextInput, View } from 'react-native';
import { TabHead } from '../nav/TabHead';
import { usePageTitle } from '../nav/usePageTitle';
import { useOnline } from '../network/useOnline';
import { OFFLINE_LIBRARY, STALE_LIBRARY } from '../states/copy';
import { useAppChrome } from '../today/useAppChrome';
import { filterEmpty } from './book/empty';
import { FindArea, openRow } from './book/FindArea';
import { FindField } from './book/FindField';
import { findBlocks } from './book/findView';
import { HomeParts } from './book/HomeParts';
import { showFrom, showParams } from './book/params';
import { ShowChips } from './book/ShowChips';
import { continueText, countOf, homeEyebrow, homeTally, type Show } from './book/show';
import { useLibraryHome } from './book/useBook';
import { useFind } from './book/useFind';
import { ContinueCard } from './ContinueCard';
import { LibraryStates } from './LibraryStates';
import { useMeanwhileSubject } from './useMeanwhileSubject';
import { useTabBack } from './useTabBack';
import { BACK_TO_OWN, meanwhileLine } from './view';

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
  const { load, retry, refresh, refreshing, stale } = useLibraryHome(subject?.id ?? null);
  const online = useOnline();
  const layout = useAppLayout();
  const params = useLocalSearchParams<{ show?: string; hy?: string; q?: string }>();
  const show = showFrom(params);
  const name = load.state === 'ready' ? load.data.name : null;
  // "Search all of Harrison's" from a part's Find arrives with its words.
  const [query, setQuery] = useState(() => (typeof params.q === 'string' ? params.q : ''));
  const [finding, setFinding] = useState(false);
  const [chapter, setChapter] = useState<number | null>(null);
  const field = useRef<ComponentRef<typeof TextInput>>(null);
  const loaded = load.state === 'ready' ? load.data.home : null;
  const find = useFind(subject?.id ?? null, loaded?.contentsHash ?? null, query, null);
  // Web: "/" focuses Find (rule 9).
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    type Key = { key: string; preventDefault: () => void };
    type Doc = { addEventListener(t: 'keydown', f: (e: Key) => void): void; removeEventListener(t: 'keydown', f: (e: Key) => void): void; activeElement?: { tagName?: string } };
    const doc = (globalThis as { document?: Doc }).document;
    if (!doc) return;
    const on = (e: Key) => {
      const tag = doc.activeElement?.tagName;
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        field.current?.focus();
      }
    };
    doc.addEventListener('keydown', on);
    return () => doc.removeEventListener('keydown', on);
  }, []);
  const { nav, sheets } = useAppChrome('library', name, () => {
    setSubject(null);
    retry();
  });
  useTabBack();
  usePageTitle('Library');

  const data = load.state === 'ready' ? load.data : null;
  // Onboarding is not finished: Today decides where the doctor goes.
  if (data && !data.home) return <Redirect href="/today" />;
  const home = data?.home?.book ? data.home : null;
  const toOwn = subject ? () => setSubject(null) : undefined;
  const setShow = (s: Show) => router.setParams({ show: undefined, hy: undefined, ...showParams(s) });
  const toPart = (n: number) => router.push({ pathname: '/library/part/[number]', params: { number: String(n), ...showParams(show) } });
  const strip = !home ? null : !online ? OFFLINE_LIBRARY : stale ? STALE_LIBRARY : null;

  const header = (
    <View style={styles.header}>
      {strip ? <StatusStrip text={strip.line} action={{ label: strip.action, onPress: refresh }} /> : null}
      <TabHead>
        <View style={styles.head}>
          <Text accessibilityRole="header" aria-level={1} style={styles.title}>
            Library
          </Text>
          {subject && toOwn ? (
            <View style={styles.meanwhile}>
              <Text style={styles.sub}>{meanwhileLine(home?.subject.name ?? subject.name)}</Text>
              <Button variant="link" label={BACK_TO_OWN} onPress={toOwn} style={styles.back} />
            </View>
          ) : null}
        </View>
      </TabHead>
    </View>
  );

  if (!home) {
    const coming = data?.home ?? undefined;
    return (
      <>
        <AppScreen nav={nav} header={header}>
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
  const c = home.counts;
  const cancel = () => {
    setQuery('');
    setFinding(false);
    if (params.q) router.setParams({ q: undefined });
    field.current?.blur();
  };
  const submit = () => {
    const first = find.contents && find.found ? findBlocks(find.contents, find.found, query, find.stateOf, new Set(), null).find((b) => b.kind === 'row') : undefined;
    if (first?.kind === 'row') openRow(first.row, setChapter);
  };
  const searching = query.trim().length > 0;
  const matching = home.parts.filter((p) => countOf(p.counts, show) > 0).length;
  const empty = filterEmpty(c, show, null, null, !!home.today);
  const carry = home.continue;
  return (
    <>
      <AppScreen nav={nav} header={header} refreshing={refreshing} onRefresh={refresh}>
        <View style={styles.list}>
          <FindField ref={field} value={query} onChange={setQuery} active={finding || searching} onFocus={() => setFinding(true)} onCancel={cancel} onSubmit={submit} placeholder="Find a chapter, topic or number" />
          {searching ? <FindArea query={query} book={home.book!.shortLabel} parts={home.parts} find={find} chapter={chapter} onChapter={setChapter} /> : null}
          {searching ? null : carry ? <ContinueCard title={carry.title} line={continueText(carry)} onPress={() => open(carry.slug)} /> : null}
          {searching ? null : <ShowChips show={show} onShow={setShow} counts={wide ? c : undefined} />}
          {searching ? null : empty ? (
            <StatePanel
              level={2}
              announce="status"
              title={empty.title}
              body={empty.body ?? undefined}
              actions={[{ label: empty.action.label, onPress: () => (empty.action.today && home.today ? open(home.today.slug) : setShow(empty.action.show)), kind: 'secondary' }]}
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
    </>
  );
}

const styles = StyleSheet.create({
  header: { gap: space.xl },
  head: { gap: space.xs },
  title: { fontFamily: font.heading, fontSize: type.pageTitle.size, lineHeight: type.pageTitle.line, color: color.ink },
  sub: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
  meanwhile: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: space.md },
  back: { marginLeft: -space.xs * 2 },
  list: { gap: space.lg },
  parts: { gap: space.sm },
  eyebrowRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', gap: space.md },
  eyebrow: { flexShrink: 1, fontFamily: font.uiSemibold, fontSize: type.small.size, lineHeight: type.small.line, letterSpacing: 0.6, color: color.tealText },
  tally: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.muted },
});
