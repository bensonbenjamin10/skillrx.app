import { router, useLocalSearchParams } from 'expo-router';
import { useOnline } from '../network/useOnline';
import { OFFLINE_LIBRARY, STALE_LIBRARY } from '../states/copy';
import { showChange, showFrom } from './book/params';
import type { Show } from './book/show';
import { useLibraryHome } from './book/useBook';
import { useFind } from './book/useFind';
import { leadOf } from './lead';
import { useLimitChrome } from './limit/useLimitChrome';
import { useFinding } from './useFinding';
import { useMeanwhileSubject } from './useMeanwhileSubject';
import { useTabBack } from './useTabBack';

/**
 * What the Library's Home holds however many panes the window has: the book's parts and counts, the subject (her own, or
 * the one opened meanwhile), the filter in the page's URL, Find over the whole book, the daily limit's gate, and the note
 * it leads with. `tab`: the page is the tab itself (/library), not a part opened from somewhere.
 * `onBook`: the book has changed, by a goal switched or a subject opened or left.
 */
export function useHomePage(tab = true, onBook: () => void = () => undefined) {
  const [subject, chooseSubject] = useMeanwhileSubject();
  const setSubject = (next: Parameters<typeof chooseSubject>[0]) => {
    chooseSubject(next);
    onBook();
  };
  const home = useLibraryHome(subject?.id ?? null);
  const params = useLocalSearchParams<{ show?: string; hy?: string; short?: string; q?: string }>();
  const online = useOnline();
  const data = home.load.state === 'ready' ? home.load.data : null;
  const book = data?.home?.book ? data.home : null;
  // Before Find's own Back handling, which then runs first and closes it.
  useTabBack(tab);
  // "Search all of Harrison's" from a part's Find arrives with its words.
  const finding = useFinding(typeof params.q === 'string' ? params.q : '');
  const find = useFind(subject?.id ?? null, data?.home?.contentsHash ?? null, finding.query, null, finding.finding, !!book);
  const chrome = useLimitChrome(data?.name ?? null, () => {
    setSubject(null);
    home.retry();
  }, home.reload);
  return {
    ...home,
    ...chrome,
    subject,
    setSubject,
    /** The book with something to list; null while loading, on a failure, and in a subject with no notes yet. */
    book,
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
