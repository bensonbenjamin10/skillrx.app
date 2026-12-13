import { useSyncExternalStore } from 'react';
import { Platform } from 'react-native';

const KEY = 'skillrx.nav.shortcuts.v1';
const listeners = new Set<() => void>();
let on: boolean | null = null;

/**
 * Whether the tabs' keyboard shortcuts are read (board WebIslandKeys): on by default, switched in Me, kept on this
 * browser only, and so also after signing out (a doctor who dictates and turned them off does not get them back by
 * signing in again). Single-letter shortcuts need this switch (WCAG 2.1.4). The apps have no shortcuts: always off.
 */
export function shortcutsOn(): boolean {
  if (Platform.OS !== 'web') return false;
  if (on === null) {
    try {
      on = globalThis.localStorage?.getItem(KEY) !== 'off';
    } catch {
      on = true;
    }
  }
  return on;
}

export function setShortcutsOn(next: boolean): void {
  on = next;
  try {
    globalThis.localStorage?.setItem(KEY, next ? 'on' : 'off');
  } catch {
    // A choice that cannot be kept still holds for this visit.
  }
  for (const tell of listeners) tell();
}

// Another window of this browser changed the choice: read it again, so two open windows never disagree.
const onStorage = (e: { key: string | null }): void => {
  if (e.key !== null && e.key !== KEY) return;
  on = null;
  for (const tell of listeners) tell();
};
type Win = { addEventListener?: (type: 'storage', fn: typeof onStorage) => void; removeEventListener?: (type: 'storage', fn: typeof onStorage) => void };

const subscribe = (tell: () => void): (() => void) => {
  const win = Platform.OS === 'web' ? (globalThis as unknown as Win) : null;
  if (listeners.size === 0) win?.addEventListener?.('storage', onStorage);
  listeners.add(tell);
  return () => {
    listeners.delete(tell);
    if (listeners.size === 0) win?.removeEventListener?.('storage', onStorage);
  };
};

/** The choice, live: every tab's navigation and Me's switch follow it at once. */
export const useShortcutsOn = (): boolean => useSyncExternalStore(subscribe, shortcutsOn, () => Platform.OS === 'web');
