import { LIBRARY_OWN_SUBJECT, type LibraryHome, type LibraryPart } from '@skillrx/contracts';
import { keepLoad } from '../../states/lastLoad';
import { useTabLoad } from '../../states/useTabLoad';
import { homeRows, keepMetered, partRows } from '../limit/meteredNotes';
import { keptOf } from '../place';

/** Where the names of a subject's books are kept for this run of the app (`useLibraryPlace`). */
export const KEPT_BOOKS = 'library:books';

export interface HomeData {
  /** Null: onboarding is not finished (Today decides where the doctor goes). */
  home: LibraryHome | null;
  name: string | null;
}

const homeKey = (at: string) => `library-home:${at}`;

/**
 * With several books, what Home kept beyond its own page: the books' names, and the book under its own slug too, so
 * choosing it later paints at once (ADR-0040).
 */
export function keepShelf(who: string | null | undefined, data: HomeData): void {
  const names = keptOf(data.home);
  keepLoad(KEPT_BOOKS, who, names);
  if (names?.books.length && data.home?.book) keepLoad(homeKey(data.home.book.slug), who, data);
}

/**
 * The Library's Home at full-book scale (R1-95): the book's parts and where the doctor stands. `at`: a book's slug, the
 * subject opened meanwhile, or null for their own subject (the server then opens the book with today's note). How it loads, keeps the last list and reloads: `useTabLoad`. Its rows' `metered` (R1-186)
 * is kept before they draw, from a load still wanted (`meteredNotes`), for the daily limit's gate.
 */
export function useLibraryHome(at: string | null) {
  const s = at ?? LIBRARY_OWN_SUBJECT;
  return useTabLoad<HomeData>(
    homeKey(s),
    async (client) => {
      const [{ home }, me] = await Promise.all([client.path.libraryHome({ subject: s }), client.identity.me()]);
      return { home, name: me.displayName };
    },
    (data, who) => {
      keepMetered(who, homeRows(data.home));
      keepShelf(who, data);
    },
  );
}

/** One part: its sections, every chapter and its notes; `metered` kept as Home's. `number` null: not known yet (Home names it), so it waits. */
export function useLibraryPart(at: string | null, number: number | null) {
  const s = at ?? LIBRARY_OWN_SUBJECT;
  return useTabLoad<LibraryPart | null>(
    `library-part:${s}:${number}`,
    async (client) => (number === null ? new Promise<never>(() => undefined) : (await client.path.libraryPart({ subject: s, number: String(number) })).part),
    (part, who) => keepMetered(who, partRows(part)),
  );
}
