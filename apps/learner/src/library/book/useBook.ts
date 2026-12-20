import { LIBRARY_OWN_SUBJECT, type LibraryHome, type LibraryPart } from '@skillrx/contracts';
import { useSession } from '../../session/context';
import { useTabLoad } from '../../states/useTabLoad';
import { homeRows, keepMetered, partRows } from '../limit/meteredNotes';

export interface HomeData {
  /** Null: onboarding is not finished (Today decides where the doctor goes). */
  home: LibraryHome | null;
  name: string | null;
}

/**
 * The Library's Home at full-book scale (R1-95): the book's parts and where the doctor stands, for their own subject
 * or the one opened meanwhile. How it loads, keeps the last list and reloads: `useTabLoad`. Its rows' `metered` (R1-186)
 * is kept before they draw (`meteredNotes`), for the daily limit's gate.
 */
export function useLibraryHome(subject: string | null) {
  const s = subject ?? LIBRARY_OWN_SUBJECT;
  const who = useSession().doctor?.id;
  return useTabLoad<HomeData>(`library-home:${s}`, async (client) => {
    const [{ home }, me] = await Promise.all([client.path.libraryHome({ subject: s }), client.identity.me()]);
    keepMetered(who, homeRows(home));
    return { home, name: me.displayName };
  });
}

/** One part: its sections, every chapter and its notes (the list is windowed on the device); `metered` kept as Home's. */
export function useLibraryPart(subject: string | null, number: number) {
  const s = subject ?? LIBRARY_OWN_SUBJECT;
  const who = useSession().doctor?.id;
  return useTabLoad<LibraryPart | null>(`library-part:${s}:${number}`, async (client) => {
    const { part } = await client.path.libraryPart({ subject: s, number: String(number) });
    keepMetered(who, partRows(part));
    return part;
  });
}
