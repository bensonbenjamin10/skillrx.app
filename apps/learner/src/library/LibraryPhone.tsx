import { color, font, space, type } from '@skillrx/tokens';
import { AppScreen } from '@skillrx/ui';
import { router } from 'expo-router';
import { useRef, type ComponentRef } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { usePageTitle } from '../nav/usePageTitle';
import { HeldTwin } from './book/HeldTwin';
import { filterEmpty } from './book/empty';
import { FindArea } from './book/FindArea';
import { partOpener, submitFind } from './book/findOpen';
import { HomeParts } from './book/HomeParts';
import { bookParam, showParams } from './book/params';
import { SavedLink } from './book/SavedLink';
import { countOf, filtered, homeLine } from './book/show';
import { ShowTabs } from './book/ShowTabs';
import { BookNames } from './BookNames';
import { FindBox } from './FindBox';
import { LibraryBones } from './LibraryBones';
import { LibraryMessage } from './LibraryMessage';
import { LibraryStates } from './LibraryStates';
import { LibraryStrip } from './LibraryStrip';
import { LimitContext } from './limit/LimitContext';
import { MeanwhileLine } from './MeanwhileLine';
import { RESUME_BAR, ResumeBar } from './ResumeBar';
import { ResumeBlock } from './ResumeBlock';
import { leadsWithNote } from './shelf';
import { useHeldHead } from './useHeldHead';
import type { HomePage } from './useHomePage';

/**
 * The Library in one pane (boards Main, LibraryPhoneScrolled, LibraryPhoneShort, StateLibrary*): Find and Saved, the names of
 * the subject's books when it has several, the note
 * she left open, then the book's parts edge to edge under All, To read, Read, High yield and Up to 15 min. As the parts
 * scroll the note folds to a Resume bar, held with the filter. Every number is the server's.
 */
export function LibraryPhone({ page }: { page: HomePage }) {
  const { book, books, slug, lead, finding, find, show, setShow, limit } = page;
  usePageTitle('Library');
  const twin = useRef<ComponentRef<typeof View>>(null);
  const head = useHeldHead(lead ? RESUME_BAR : 0);
  const searching = finding.searching;
  const toPart = (n: number) => router.push({ pathname: '/library/part/[number]', params: { number: String(n), ...bookParam(slug), ...showParams(show) } });
  const resume = () => lead && page.open(lead.slug);
  const empty = book ? filterEmpty(book.counts, show, null, !!book.today) : null;
  const loading = page.load.state === 'loading';
  // With several books the head stands before the open one has loaded, and when it does not load.
  const canFind = !!book || slug !== null;
  const held = head.held && !!book && !searching;
  return (
    <LimitContext.Provider value={limit.rows}>
      <AppScreen
        edge
        nav={page.nav}
        refreshing={page.refreshing}
        onRefresh={page.refresh}
        onScroll={head.onScroll}
        overlay={
          <>
            {held ? (
              <View style={styles.held}>
                <HeldTwin twin={twin}>
                {lead ? <ResumeBar lead={lead} onPress={resume} /> : null}
                <ShowTabs show={show} onShow={setShow} />
                </HeldTwin>
              </View>
            ) : null}
            {page.banner}
          </>
        }
      >
        <View onLayout={head.onHead}>
          <View style={styles.find}>
            {canFind || loading ? <FindBox find={finding} onSubmit={() => submitFind(finding, find, { gate: limit.gate, onPart: partOpener(slug) }, books)} placeholder="Find a chapter or topic" /> : <Text accessibilityRole="header" aria-level={1} style={styles.name}>Library</Text>}
            {finding.finding || searching ? null : <SavedLink onPress={() => router.setParams({ view: 'saved', show: undefined, hy: undefined, short: undefined, q: undefined })} />}
          </View>
          {books.length && !searching ? <BookNames books={books} chosen={slug} onBook={page.setBook} kind="phone" gutter={20} /> : null}
          <LibraryStrip strip={page.strip} onPress={page.refresh} />
          {page.away ? <MeanwhileLine name={book?.subject.name ?? page.away.name} onBack={() => page.setSubject(null)} /> : null}
          {searching ? null : lead ? <ResumeBlock lead={lead} onPress={resume} /> : loading && (!page.shelfBook || leadsWithNote(page.shelfBook)) ? <LibraryBones kind="block" label="Loading the Library" /> : books.length && (book || loading) ? <View style={styles.gap} /> : null}
        </View>
        {searching && canFind ? (
          <FindArea finding={finding} book={page.name ?? book?.subject.textbook ?? ''} slug={slug} books={books} parts={book?.parts} find={find} />
        ) : !book ? (
          loading ? (
            <>
              {slug ? <ShowTabs show={show} onShow={setShow} /> : null}
              <LibraryBones kind="parts" label="Loading the parts" />
            </>
          ) : (
            <LibraryStates page={page} />
          )
        ) : (
          <>
            {/* Under its held twin it is out of the way of a screen reader and the keyboard, and keeps its place. */}
            <View ref={twin} style={held ? styles.under : null} aria-hidden={held} accessibilityElementsHidden={held} importantForAccessibility={held ? 'no-hide-descendants' : 'auto'}>
              <ShowTabs show={show} onShow={setShow} />
            </View>
            {empty ? (
              <LibraryMessage
                announce="status"
                level={2}
                title={empty.title}
                body={empty.body}
                action={{ label: empty.action.label, onPress: () => (empty.action.today && book.today ? page.open(book.today.slug) : setShow(empty.action.show)) }}
              />
            ) : (
              <>
                {filtered(show) ? <Text style={styles.count}>{homeLine(book.counts, book.parts.filter((p) => countOf(p.counts, show) > 0).length, show)}</Text> : null}
                <HomeParts home={book} show={show} onPart={toPart} />
              </>
            )}
          </>
        )}
      </AppScreen>
      {page.sheets}
    </LimitContext.Provider>
  );
}

const styles = StyleSheet.create({
  find: { minHeight: 62, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: space.md, paddingTop: space.sm, paddingBottom: 10, paddingLeft: 20, paddingRight: 16 },
  name: { fontFamily: font.heading, fontSize: type.headline.size, lineHeight: type.headline.line, color: color.ink },
  gap: { height: space.sm },
  held: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: color.surface },
  under: { visibility: 'hidden' } as object,
  count: { paddingHorizontal: 20, paddingTop: space.md, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: color.muted },
});
