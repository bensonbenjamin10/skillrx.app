import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { stepTo } from './model';

type Key = {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  preventDefault: () => void;
};
type El = {
  tagName?: string;
  focus?: (o?: { preventScroll?: boolean }) => void;
  scrollIntoView?: (o: { block: 'nearest' }) => void;
};
type Doc = {
  addEventListener(t: 'keydown', f: (e: Key) => void): void;
  removeEventListener(t: 'keydown', f: (e: Key) => void): void;
  activeElement?: El | null;
  querySelector(s: string): El | null;
};

/**
 * Web keys on the results (board SearchResultsWeb, design M5): ↑ ↓ move the chosen row, from the field too, and put
 * the keyboard on it, so Enter opens it as a tap does; Enter in the field opens the chosen row once one is chosen.
 * Esc goes back (the field's own Esc does the same). Nothing in the apps.
 */
export function useResultKeys(
  keys: readonly string[],
  at: string | null,
  o: {
    onMove: (key: string) => void;
    onEnter: (key: string) => void;
    onBack: () => void;
  },
): void {
  const live = useRef({ keys, at, o });
  live.current = { keys, at, o };
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const doc = (globalThis as { document?: Doc }).document;
    if (!doc) return;
    const on = (e: Key) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const { keys: ks, at: now, o: act } = live.current;
      const tag = doc.activeElement?.tagName;
      if (tag === 'TEXTAREA') return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const next = stepTo(ks, now, e.key === 'ArrowDown' ? 1 : -1);
        if (!next) return;
        e.preventDefault();
        act.onMove(next);
        const row = doc.querySelector(`[data-srow=${JSON.stringify(next)}]`);
        row?.focus?.({ preventScroll: true });
        row?.scrollIntoView?.({ block: 'nearest' });
      } else if (e.key === 'Enter' && tag === 'INPUT' && now) {
        e.preventDefault();
        act.onEnter(now);
      } else if (e.key === 'Escape' && tag !== 'INPUT') {
        act.onBack();
      }
    };
    doc.addEventListener('keydown', on);
    return () => doc.removeEventListener('keydown', on);
  }, []);
}
