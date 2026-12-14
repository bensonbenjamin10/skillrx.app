import { LIBRARY_OWN_SUBJECT, type LibraryHome, type LibraryPart } from '@skillrx/contracts';
import { useTabLoad } from '../../states/useTabLoad';

export interface HomeData {
  /** Null: onboarding is not finished (Today decides where the doctor goes). */
  home: LibraryHome | null;
  name: string | null;
}

/**
 * The Library's Home at full-book scale (R1-95): the book's parts and where the doctor stands, for their own subject
 * or the one opened meanwhile. How it loads, keeps the last list and reloads: `useTabLoad`.
 */
export function useLibraryHome(subject: string | null) {
  const s = subject ?? LIBRARY_OWN_SUBJECT;
  return useTabLoad<HomeData>(`library-home:${s}`, async (client) => {
    const [{ home }, me] = await Promise.all([client.path.libraryHome({ subject: s }), client.identity.me()]);
    return { home, name: me.displayName };
  });
}

/** One part: its sections, every chapter and its notes (the list is windowed on the device). */
export function useLibraryPart(subject: string | null, number: number) {
  const s = subject ?? LIBRARY_OWN_SUBJECT;
  return useTabLoad<LibraryPart | null>(`library-part:${s}:${number}`, async (client) => (await client.path.libraryPart({ subject: s, number: String(number) })).part);
}
