import { useNavigation } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { type TabHref, useOpenTab } from './useTabLink';

/** The second key of each tab's shortcut: "g" then this letter. */
export const TAB_KEYS = { today: 't', path: 'p', library: 'l', me: 'm' } as const;

const PAGES: Record<string, { tab: string; href: TabHref }> = { t: { tab: 'today', href: '/today' }, p: { tab: 'path', href: '/path' }, l: { tab: 'library', href: '/library' } };
/** How long "g" waits for its letter. */
export const CHORD_MS = 1500;

/**
 * One key of the two-key shortcut. `armedAt`: when "g" was pressed, 0 if it was not. Returns the new `armedAt` and what
 * the key opens, if it completed a shortcut: a page's letter, Me's, or nothing (any other key drops the "g").
 */
export function chordStep(armedAt: number, key: string, now: number): { armedAt: number; open: string | null } {
  const k = key.toLowerCase();
  if (!armedAt || now - armedAt >= CHORD_MS) return { armedAt: k === 'g' ? now : 0, open: null };
  return { armedAt: 0, open: k in PAGES || k === TAB_KEYS.me ? k : null };
}

/** Typing somewhere: a field, a text box, anything editable. A shortcut's letters belong to it. */
function typing(target: EventTarget | null): boolean {
  const el = target as { tagName?: string; isContentEditable?: boolean } | null;
  return !!el && (el.isContentEditable === true || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName ?? ''));
}

/**
 * The web's shortcuts for the tabs (boards *WebIsland*, note on keyboard order): "g" then "t", "p", "l" or "m" opens
 * Today, the Path, the Library or Me's menu, so a keyboard is never far from the island at the window's foot. Off
 * while the doctor is typing, while a key is held with Ctrl, Alt or ⌘, and while a sheet is open over the page (its
 * own keys come first). Only the page in front answers: the tabs behind it stay mounted, and each has this navigation.
 * In the apps there is nothing to listen to.
 */
export function useTabShortcuts(onMe?: () => void): void {
  const openTab = useOpenTab();
  const navigation = useNavigation();
  // The latest of both, so the listener is set once and never acts on a page that has gone.
  const act = useRef({ openTab, onMe });
  act.current = { openTab, onMe };
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    let armed = 0;
    const onKey = (e: KeyboardEvent) => {
      if (!navigation.isFocused() || e.ctrlKey || e.altKey || e.metaKey || typing(e.target) || document.querySelector('[aria-modal="true"]')) {
        armed = 0;
        return;
      }
      const step = chordStep(armed, e.key, Date.now());
      armed = step.armedAt;
      if (!step.open) return;
      const page = PAGES[step.open];
      if (page) act.current.openTab(page.tab, page.href);
      else act.current.onMe?.();
      e.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigation]);
}
