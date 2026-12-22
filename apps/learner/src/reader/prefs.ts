import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { MIDDLE_STOP, validStop } from './textStops';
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
  await Promise.all([loadListHidden(), loadTextStop()]);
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

const TEXT_KEY = 'skillrx.reader.text.v1';
let textStop: number | null = null;

/** On phone and tablet the text size is read with the theme, so the note is never drawn at one size and then another. */
async function loadTextStop(): Promise<void> {
  if (Platform.OS === 'web' || textStop !== null) return;
  try {
    textStop = validStop(await SecureStore.getItemAsync(TEXT_KEY));
  } catch {
    textStop = MIDDLE_STOP;
  }
}

/** The Aa sheet's text size on this device (board ReaderPhoneAa), known when the note is first drawn. */
export function textStopNow(): number {
  if (textStop === null && Platform.OS === 'web') {
    try {
      textStop = validStop(globalThis.localStorage?.getItem(TEXT_KEY) ?? null);
    } catch {
      textStop = MIDDLE_STOP;
    }
  }
  return textStop ?? MIDDLE_STOP;
}

export async function saveTextStop(stop: number): Promise<void> {
  textStop = stop;
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(TEXT_KEY, String(stop));
    else await SecureStore.setItemAsync(TEXT_KEY, String(stop));
  } catch {
    // A size that cannot be kept still applies for this visit.
  }
}

const SPEED_KEY = 'skillrx.listen.speed.v1';
const SPEEDS: readonly number[] = [0.75, 1, 1.25, 1.5, 2];
let speed: number | null = null;

/**
 * Listen's speed (board ListenStates2, "Voice and speed"): a device preference like the theme, kept here with the reader's
 * other preferences and by the same means (review L11), not in a store of its own. Any other value reads as 1×.
 */
export async function loadSpeedPref(): Promise<number> {
  if (speed !== null) return speed;
  try {
    const n = Number(Platform.OS === 'web' ? (globalThis.localStorage?.getItem(SPEED_KEY) ?? null) : await SecureStore.getItemAsync(SPEED_KEY));
    speed = SPEEDS.includes(n) ? n : 1;
  } catch {
    speed = 1;
  }
  return speed;
}

export async function saveSpeedPref(rate: number): Promise<void> {
  speed = rate;
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(SPEED_KEY, String(rate));
    else await SecureStore.setItemAsync(SPEED_KEY, String(rate));
  } catch {
    // A speed that cannot be kept still applies for this visit.
  }
}

const WARNED_KEY = 'skillrx.listen.warned.v1';

/**
 * The reading day Listen last said "five minutes left" in (R1-162; server plan §4: said once a reading day, the device
 * keeps the flag): the meter's `resetsAt` of that day, or null.
 */
export async function loadWarnedDay(): Promise<string | null> {
  try {
    return Platform.OS === 'web' ? (globalThis.localStorage?.getItem(WARNED_KEY) ?? null) : await SecureStore.getItemAsync(WARNED_KEY);
  } catch {
    return null;
  }
}

export async function saveWarnedDay(day: string): Promise<void> {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(WARNED_KEY, day);
    else await SecureStore.setItemAsync(WARNED_KEY, day);
  } catch {
    // Not kept: at worst the warning is said once more today.
  }
}

/** How long a doctor has read an unfinished note on this device (a shared tablet keeps each one's own), across visits: its end finishes it by itself only after enough of it. */
const readKey = (doctorId: string, slug: string) => `skillrx.reader.read.v1.${doctorId}.${slug}`.replace(/[^A-Za-z0-9._-]/g, '_');

export async function loadReadSeconds(doctorId: string, slug: string): Promise<number> {
  try {
    const n = Number((Platform.OS === 'web' ? globalThis.localStorage?.getItem(readKey(doctorId, slug)) : await SecureStore.getItemAsync(readKey(doctorId, slug))) ?? 0);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

/** Null once the note is finished: nothing more to count. */
export async function saveReadSeconds(doctorId: string, slug: string, seconds: number | null): Promise<void> {
  try {
    if (Platform.OS === 'web') {
      if (seconds === null) globalThis.localStorage?.removeItem(readKey(doctorId, slug));
      else globalThis.localStorage?.setItem(readKey(doctorId, slug), String(seconds));
    } else if (seconds === null) await SecureStore.deleteItemAsync(readKey(doctorId, slug));
    else await SecureStore.setItemAsync(readKey(doctorId, slug), String(seconds));
  } catch {
    // Not kept: this visit counts alone, and the end may ask.
  }
}

/** "N minutes listened" on Listen's end card, kept per note on this device across visits (UX U6; server plan v2 L8). */
const listenedKey = (slug: string) => `skillrx.listen.heard.v1.${slug.replace(/[^A-Za-z0-9._-]/g, '_')}`;

export async function loadListenedMs(slug: string): Promise<number> {
  try {
    const v = Platform.OS === 'web' ? globalThis.localStorage?.getItem(listenedKey(slug)) : await SecureStore.getItemAsync(listenedKey(slug));
    const n = Number(v ?? 0);
    return Number.isFinite(n) && n > 0 ? n : 0;
  } catch {
    return 0;
  }
}

export async function saveListenedMs(slug: string, ms: number): Promise<void> {
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(listenedKey(slug), String(Math.round(ms)));
    else await SecureStore.setItemAsync(listenedKey(slug), String(Math.round(ms)));
  } catch {
    // Not kept: the card counts this visit only.
  }
}

/**
 * "Show my ink" (R1-170, boards PenMarks and PenStates "Ink hidden"): whether her ink is drawn on the note, a preference
 * of each doctor on this device (two doctors who share a tablet each keep their own). Read once per doctor and kept
 * here, so a note opened again knows it at once; on the web it is read at once (localStorage).
 */
const inkKey = (doctorId: string) => `skillrx.reader.inkhidden.v1.${doctorId.replace(/[^A-Za-z0-9._-]/g, '_')}`;
const inkHidden = new Map<string, boolean>();

/** Null on phone and tablet until `loadInkHidden` has read it. */
export function inkHiddenNow(doctorId: string): boolean | null {
  const known = inkHidden.get(doctorId);
  if (known !== undefined || Platform.OS !== 'web') return known ?? null;
  try {
    inkHidden.set(doctorId, globalThis.localStorage?.getItem(inkKey(doctorId)) === 'hidden');
  } catch {
    inkHidden.set(doctorId, false);
  }
  return inkHidden.get(doctorId)!;
}

export async function loadInkHidden(doctorId: string): Promise<boolean> {
  const now = inkHiddenNow(doctorId);
  if (now !== null) return now;
  let hidden = false;
  try {
    hidden = (await SecureStore.getItemAsync(inkKey(doctorId))) === 'hidden';
  } catch {
    // Unreadable: her ink shows.
  }
  if (!inkHidden.has(doctorId)) inkHidden.set(doctorId, hidden);
  return inkHidden.get(doctorId)!;
}

export async function saveInkHidden(doctorId: string, hidden: boolean): Promise<void> {
  inkHidden.set(doctorId, hidden);
  try {
    if (Platform.OS === 'web') globalThis.localStorage?.setItem(inkKey(doctorId), hidden ? 'hidden' : 'shown');
    else await SecureStore.setItemAsync(inkKey(doctorId), hidden ? 'hidden' : 'shown');
  } catch {
    // A preference that cannot be kept still applies for this visit.
  }
}

/**
 * A pen has been used on this device (board PenTouch, R1-173): a device fact, not a doctor's (two doctors who share a
 * tablet share its pen). On a tablet it says why "Draw with a finger" is off. The apps only: the web has no pen.
 */
const PEN_SEEN_KEY = 'skillrx.reader.penseen.v1';
let penSeen: boolean | null = null;

export async function loadPenSeen(): Promise<boolean> {
  if (penSeen !== null) return penSeen;
  try {
    penSeen = (await SecureStore.getItemAsync(PEN_SEEN_KEY)) === 'yes';
  } catch {
    penSeen = false;
  }
  return penSeen;
}

export async function savePenSeen(): Promise<void> {
  if (penSeen) return;
  penSeen = true;
  try {
    await SecureStore.setItemAsync(PEN_SEEN_KEY, 'yes');
  } catch {
    // Not kept: the next pen touch on this tablet says it again.
  }
}
