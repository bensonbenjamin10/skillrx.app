import type { SessionStore } from '@skillrx/api-client';
import { Session } from '@skillrx/contracts';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'skillrx.session.v1';

/** Parses what was stored; anything that no longer matches the contract counts as signed out. */
function parse(raw: string | null): Session | null {
  if (!raw) return null;
  try {
    const r = Session.safeParse(JSON.parse(raw));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

/** The web keeps the session in this page's memory only: the refresh token lives in the server's httpOnly cookie. */
let memory: Session | null = null;

/**
 * Phone and tablet: the OS keychain / keystore. Web: memory only (R0-010). Page script can read localStorage, so the
 * web refresh token is an httpOnly cookie instead, and a reload restores the session from it (SessionManager's
 * `webCookie`). Any session an older build left in localStorage is deleted on first load.
 */
export const isWeb = Platform.OS === 'web';
export const sessionStore: SessionStore = isWeb
  ? {
      load: async () => {
        globalThis.localStorage?.removeItem(KEY);
        return memory;
      },
      save: async (s) => {
        memory = s;
      },
      clear: async () => {
        memory = null;
      },
    }
  : {
      // A read error throws: during a refresh it must not look like "signed out" (that would delete the session).
      // The provider treats a failed read at start as signed out, without clearing anything.
      load: async () => parse(await SecureStore.getItemAsync(KEY)),
      save: (s) => SecureStore.setItemAsync(KEY, JSON.stringify(s)),
      clear: () => SecureStore.deleteItemAsync(KEY),
    };
