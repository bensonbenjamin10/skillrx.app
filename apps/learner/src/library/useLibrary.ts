import type { Library } from '@skillrx/contracts';
import { type TabLoad, useTabLoad } from '../states/useTabLoad';

export interface LibraryData {
  /** Null: onboarding is not finished, or the goal can no longer be planned (Today opens the switch for it). */
  library: Library | null;
  name: string | null;
}

export type LibraryLoad = TabLoad<LibraryData>;

/**
 * The Library as the server lists it: the doctor's own subject, or `subject` when they opened another one meanwhile
 * (its own list, from what was last shown of it or from the loading shapes). How it loads and reloads: `useTabLoad`.
 */
export function useLibrary(subject: string | null) {
  return useTabLoad<LibraryData>(`library:${subject ?? ''}`, async (client) => {
    const [{ library }, me] = await Promise.all([subject ? client.path.subjectLibrary({ subject }) : client.path.library(), client.identity.me()]);
    return { library, name: me.displayName };
  });
}
