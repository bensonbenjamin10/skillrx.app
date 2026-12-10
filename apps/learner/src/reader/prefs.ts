import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import type { ThemePref } from './theme';

const KEY = 'skillrx.reader.theme.v1';
const VALID: readonly ThemePref[] = ['auto', 'paper', 'white', 'night'];

/** The reading theme is a device preference (a night phone and a paper tablet are both fine), kept on the device only. */
export async function loadThemePref(): Promise<ThemePref> {
  try {
    const raw = Platform.OS === 'web' ? (globalThis.localStorage?.getItem(KEY) ?? null) : await SecureStore.getItemAsync(KEY);
    return VALID.includes(raw as ThemePref) ? (raw as ThemePref) : 'auto';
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
