import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import { useCallback, useEffect } from 'react';
import { useOnline } from '../network/useOnline';
import { OFFLINE_LIBRARY, STALE_LIBRARY } from '../states/copy';
import { bookFrom, showChange, showFrom } from './book/params';
import type { Show } from './book/show';
import { useLibraryHome } from './book/useBook';
import { useFind } from './book/useFind';
import { leadOf } from './lead';
import { useLimitChrome } from './limit/useLimitChrome';
import { namesOver } from './place';
import { useFinding } from './useFinding';
import { useLibraryPlace } from './useLibraryPlace';
import type { Meanwhile } from './useMeanwhileSubject';
import { useTabBack } from './useTabBack';

const bookInUrl = (slug: string | null) => router.setParams({ book: slug ?? undefined });

/**
 * What the Library's Home holds however many panes the window has: the book's parts and counts, the subject (her own, or
 * the one opened meanwhile) and the book of it that is open, the filter in the page's URL, Find over the whole subject, the
 * daily limit's gate, and the note it leads with. `tab`: the page is the tab itself (/library), not a part opened from
 * somewhere. `onBook`: another book is wanted: the one named, or, with a goal switched or a subject opened or left
 * (null), whichever the server opens.
 */
export function useHomePage(tab = true, onBook: (slug: string | null) => void = bookInUrl) {
  const params = useLocalSearchParams<{ show?: string; hy?: string; short?: string; q?: string; book?: string }>();
  const place = useLibraryPlace(bookFrom(params.book));
  const setSubject = (next: Meanwhile | null) => {
    place.setSubject(next);
    onBook(null);
  };
  const setBook = (slug: string | null) => {
    place.setBook(slug);
    onBook(slug);
  };
  const { load: loaded, ...home } = useLibraryHome(place.at);
  // A book named that has no notes now (withdrawn, or an old link): the page opens as if none was named.
  const gone = loaded.state === 'failed' && loaded.failure.kind === 'notFound' && place.slug !== null;
  // Both only while the page is in front: changing an address changes the front page's.
  useFocusEffect(
    useCallback(() => {
      if (gone) setBook(null);
    }, [gone]),
  );
  // The goal changed while this page was behind another: its address still names the old goal's book.
  const left = place.stale;
  useFocusEffect(
    useCallback(() => {
      if (!left) return;
      if (params.book !== undefined) onBook(null);
      place.freshen();
    }, [left]),
  );
  const load = gone ? ({ state: 'loading' } as const) : loaded;
  const online = useOnline();
  const data = load.state === 'ready' ? load.data : null;
  const book = data?.home?.book ? data.home : null;
  // The subject's books when it has several, and the one open: known before it loads, and when it does not.
  const books = data ? (data.home ? namesOver(data.home, place.kept) : []) : place.books;
  const chosen = book?.book?.slug ?? place.slug;
  const shelfBook = books.find((b) => b.slug === chosen);
  /** What the parts and Find are asked of: the open book, or the subject when it has one. */
  const at = shelfBook ? shelfBook.slug : place.at;
  // The page keeps the book it opened on, though today's note may move to another.
  const open = book && shelfBook ? shelfBook.slug : null;
  const { setOpened } = place;
  useEffect(() => {
    if (open) setOpened(open);
  }, [open, setOpened]);
  // Before Find's own Back handling, which then runs first and closes it.
  useTabBack(tab);
  // "Search all of Harrison's" from a part's Find arrives with its words.
  const finding = useFinding(typeof params.q === 'string' ? params.q : '');
  const find = useFind(at, data?.home?.contentsHash ?? null, finding.query, null, finding.finding, !!book || !!shelfBook);
  // A chapter's card belongs to the book it was found in.
  const { setChapter } = finding;
  useEffect(() => setChapter(null), [shelfBook?.slug, setChapter]);
  const chrome = useLimitChrome(data?.name ?? null, () => {
    setSubject(null);
    home.retry();
  }, home.reload);
  return {
    ...home,
    ...chrome,
    load,
    /** The subject on the page when it is not the doctor's own: the one opened meanwhile, or that of a book a link named. */
    away: place.subject ?? (book && !book.own ? book.subject : null),
    setSubject,
    /** The book with something to list; null while loading, on a failure, and in a subject with no notes yet. */
    book,
    /** The subject's books to choose from; empty in a subject with one. */
    books,
    /** The one of `books` that is open, by its slug, and its name. Null in a subject with one book. */
    slug: shelfBook?.slug ?? null,
    name: shelfBook?.title ?? null,
    shelfBook,
    setBook: (slug: string) => setBook(slug),
    at,
    /** Signed up but not set up: Today decides where she goes. */
    unset: !!data && !data.home,
    coming: data?.home && !data.home.book ? data.home : undefined,
    show: showFrom(params),
    setShow: (s: Show) => router.setParams(showChange(s)),
    finding,
    find,
    lead: book ? leadOf(book) : null,
    strip: !book ? null : !online ? OFFLINE_LIBRARY : home.stale ? STALE_LIBRARY : null,
    open: (slug: string, at?: string) => chrome.limit.gate(slug, () => router.push({ pathname: '/topic/[slug]', params: at ? { slug, at } : { slug } })),
  };
}
export type HomePage = ReturnType<typeof useHomePage>;
