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

/**
 * Phone and tablet: the OS keychain / keystore. Web: localStorage for now; an httpOnly refresh cookie replaces it
 * in R0-010 (identity hardening), since script on the page can read localStorage.
 */
export const sessionStore: SessionStore =
  Platform.OS === 'web'
    ? {
        load: async () => parse(globalThis.localStorage?.getItem(KEY) ?? null),
        save: async (s) => globalThis.localStorage?.setItem(KEY, JSON.stringify(s)),
        clear: async () => globalThis.localStorage?.removeItem(KEY),
      }
    : {
        // A read error throws: during a refresh it must not look like "signed out" (that would delete the session).
        // The provider treats a failed read at start as signed out, without clearing anything.
        load: async () => parse(await SecureStore.getItemAsync(KEY)),
        save: (s) => SecureStore.setItemAsync(KEY, JSON.stringify(s)),
        clear: () => SecureStore.deleteItemAsync(KEY),
      };
