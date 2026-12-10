import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { ThemePref } from './theme';

const KEY = 'skillrx.reader.theme.v1';
const VALID: readonly ThemePref[] = ['auto', 'paper', 'white', 'night'];

const valid = (raw: string | null): ThemePref => (VALID.includes(raw as ThemePref) ? (raw as ThemePref) : 'auto');

/**
 * The reading theme is a device preference (a night phone and a paper tablet are both fine), kept on the device only.
 * On the web it is read at once (localStorage), so the note never flashes in the wrong theme; null on phone and tablet,
 * where it is read with `loadThemePref` (the app has no synchronous store there).
 */
export function themePrefNow(): ThemePref | null {
  if (Platform.OS !== 'web') return null;
  try {
    return valid(globalThis.localStorage?.getItem(KEY) ?? null);
  } catch {
    return 'auto';
  }
}

export async function loadThemePref(): Promise<ThemePref> {
  try {
    return valid(Platform.OS === 'web' ? (globalThis.localStorage?.getItem(KEY) ?? null) : await SecureStore.getItemAsync(KEY));
  } catch {
    return 'auto';
  }
}

export async function saveThemePref(pref: ThemePref): Promise<void> {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(KEY, pref);
    else await SecureStore.setItemAsync(KEY, pref);
  } catch {
    // A preference that cannot be kept still applies for this visit.
  }
}
