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
  await loadListHidden();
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

const LIST_KEY = 'skillrx.reader.list.v1';
let listHidden: boolean | null = null;

/** On phone and tablet the list's preference is read with the theme: the reader draws nothing until the theme is known, so both are. */
async function loadListHidden(): Promise<void> {
  if (Platform.OS === 'web' || listHidden !== null) return;
  try {
    listHidden = (await SecureStore.getItemAsync(LIST_KEY)) === 'hidden';
  } catch {
    listHidden = false;
  }
}

/**
 * Whether the doctor has put the section list away with the top bar's Contents button (board ReaderLayout, rule 4): a
 * device preference like the theme, known when the note is first drawn, so the note does not move after it opens.
 */
export function listHiddenNow(): boolean {
  if (listHidden === null && Platform.OS === 'web') {
    try {
      listHidden = globalThis.localStorage?.getItem(LIST_KEY) === 'hidden';
    } catch {
      listHidden = false;
    }
  }
  return listHidden ?? false;
}

export async function saveListHidden(hidden: boolean): Promise<void> {
  listHidden = hidden;
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(LIST_KEY, hidden ? 'hidden' : 'shown');
    else await SecureStore.setItemAsync(LIST_KEY, hidden ? 'hidden' : 'shown');
  } catch {
    // A preference that cannot be kept still applies for this visit.
  }
}
