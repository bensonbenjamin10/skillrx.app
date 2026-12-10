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
        load: async () => {
          try {
            return parse(globalThis.localStorage?.getItem(KEY) ?? null);
          } catch {
            return null; // storage blocked (private mode, policy)
          }
        },
        save: async (s) => globalThis.localStorage?.setItem(KEY, JSON.stringify(s)),
        clear: async () => globalThis.localStorage?.removeItem(KEY),
      }
    : {
        // A keystore that can't be read (it happens on Android after a restore) counts as signed out, not as an error.
        load: async () => parse(await SecureStore.getItemAsync(KEY).catch(() => null)),
        save: (s) => SecureStore.setItemAsync(KEY, JSON.stringify(s)),
        clear: () => SecureStore.deleteItemAsync(KEY),
      };
