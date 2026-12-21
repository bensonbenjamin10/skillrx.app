import { hasFinePointer, usePageFocus } from '@skillrx/ui';
import { router, useNavigation } from 'expo-router';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { shortcutsOn } from './shortcutPref';
import { type TabHref, useOpenTab } from './useTabLink';

/** The second key of each tab's shortcut: "g" then this letter (Search's, the island's door: ADR-0032). */
export const TAB_KEYS = { today: 't', path: 'p', library: 'l', me: 'm', search: 's' } as const;

const PAGES: Record<string, { tab: string; href: TabHref }> = { t: { tab: 'today', href: '/today' }, p: { tab: 'path', href: '/path' }, l: { tab: 'library', href: '/library' } };
/** How long "g" waits for its letter. */
export const CHORD_MS = 1500;

/**
 * Keys that are held with another and type nothing by themselves: they neither start a shortcut nor drop its "g".
 * (Ctrl, Alt and ⌘ never get here: a press of theirs is not the tabs' to read, and drops it.)
 */
const HELD = ['shift', 'capslock'];

/**
 * The letter a key press stands for: what it types, or, where the layout types a letter of another script there (Greek,
 * Cyrillic, Devanagari), the letter printed on that key of a US board (`code`, "KeyG"). A comma or a digit stays itself.
 */
export function letterOf(key: string, code = ''): string {
  if (key.length !== 1 || key.charCodeAt(0) < 128 || !/^\p{L}$/u.test(key)) return key.toLowerCase();
  const printed = /^Key([A-Z])$/.exec(code);
  return printed?.[1] ? printed[1].toLowerCase() : key.toLowerCase();
}

/**
 * One key of the two-key shortcut. `armedAt`: when "g" was pressed, 0 if it was not. Returns the new `armedAt` and what
 * the key opens, if it completed a shortcut: a page's letter, Me's, or nothing (any other key drops the "g"; Shift and
 * the other held keys change nothing).
 */
export function chordStep(armedAt: number, key: string, now: number): { armedAt: number; open: string | null } {
  const k = key.toLowerCase();
  if (HELD.includes(k)) return { armedAt, open: null };
  if (!armedAt || now - armedAt >= CHORD_MS) return { armedAt: k === 'g' ? now : 0, open: null };
  return { armedAt: 0, open: k in PAGES || k === TAB_KEYS.me || k === TAB_KEYS.search ? k : null };
}

/** A key press as the tabs read it (a `KeyboardEvent`'s own fields). */
export interface KeyPress {
  ctrlKey: boolean;
  altKey: boolean;
  metaKey: boolean;
  target: EventTarget | null;
  /** Part of a word being composed (an input method), a key held down, or one something else already took. */
  isComposing?: boolean;
  repeat?: boolean;
  defaultPrevented?: boolean;
}

/** Whether a key press is the tabs' to read: not one held with Ctrl, Alt or ⌘, typed into a field, composed, repeated or already taken. */
export function shortcutKey(e: KeyPress): boolean {
  return !(e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.repeat || e.defaultPrevented || typing(e.target));
}

/** Typing somewhere: a field, a text box, anything editable or that says it is one. A shortcut's letters belong to it. */
function typing(target: EventTarget | null): boolean {
  const el = target as { tagName?: string; isContentEditable?: boolean; getAttribute?: (name: string) => string | null } | null;
  if (!el) return false;
  const role = el.getAttribute?.('role') ?? '';
  return el.isContentEditable === true || ['INPUT', 'TEXTAREA', 'SELECT'].includes(el.tagName ?? '') || ['textbox', 'searchbox', 'combobox'].includes(role);
}

/**
 * The web's shortcuts for the tabs (boards *WebIsland*, note on keyboard order): "g" then "t", "p", "l", "m" or "s" opens
 * Today, the Path, the Library, Me's menu or Search (ADR-0032), so a keyboard is never far from the island at the window's foot. Off
 * when the doctor switched them off in Me (`shortcutPref`), while the doctor is typing, while a key is held with
 * Ctrl, Alt or ⌘, and while a sheet is open over the page (its own keys come first). Only the page in front answers: the tabs behind it stay mounted, and each has this navigation.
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
      // Only where Me offers their switch (a mouse or trackpad): a touch-only browser has no way to turn them off.
      if (!shortcutsOn() || !hasFinePointer(true) || !navigation.isFocused() || !shortcutKey(e) || document.querySelector('[aria-modal="true"]')) {
        armed = 0;
        return;
      }
      const step = chordStep(armed, letterOf(e.key, e.code), Date.now());
      armed = step.armedAt;
      if (!step.open) return;
      const page = PAGES[step.open];
      if (page) act.current.openTab(page.tab, page.href);
      else if (step.open === TAB_KEYS.search) router.push('/search');
      else act.current.onMe?.();
      e.preventDefault();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [navigation]);
}

/**
 * When a tab's page comes to the front on the web (a tab clicked, a shortcut, Back from a note), the keyboard's focus
 * moves to the page, so Space, Page Down and the arrows scroll it at once and the next Tab is the page's first control
 * (ADR-0017). Not on the page a browser first loads, where nothing has been pressed yet: there Tab still starts at
 * "Skip to content" and the tabs.
 */
// Whether the doctor has pressed anything yet, for browsers that do not say (`navigator.userActivation`).
let acted = false;
if (Platform.OS === 'web' && typeof document !== 'undefined')
  for (const kind of ['keydown', 'pointerdown']) document.addEventListener(kind, () => void (acted = true), { capture: true, once: true });

export function useFocusPageOnArrival(): void {
  const navigation = useNavigation();
  const focusPage = usePageFocus();
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof navigator === 'undefined') return;
    const arrive = () => {
      const pressed = (navigator as { userActivation?: { hasBeenActive: boolean } }).userActivation?.hasBeenActive ?? acted;
      // Once the page is drawn in front: a page still behind another cannot take the focus.
      if (pressed) requestAnimationFrame(focusPage);
    };
    // A page opened for the first time is in front before this listens.
    if (navigation.isFocused()) arrive();
    return navigation.addListener('focus', arrive);
  }, [navigation, focusPage]);
}
