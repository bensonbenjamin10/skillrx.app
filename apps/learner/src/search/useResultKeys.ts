import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { SEARCH_RX_ID } from '../reader/rx/search';
import { stepTo } from './model';

type Key = {
  key: string;
  altKey: boolean;
  ctrlKey: boolean;
  metaKey: boolean;
  preventDefault: () => void;
  stopPropagation: () => void;
};
type El = {
  getAttribute?: (name: string) => string | null;
  closest?: (selector: string) => unknown;
  tagName?: string;
  focus?: (o?: { preventScroll?: boolean }) => void;
  scrollIntoView?: (o: { block: 'nearest' }) => void;
};
type Doc = {
  addEventListener(t: 'keydown', f: (e: Key) => void, capture: boolean): void;
  removeEventListener(t: 'keydown', f: (e: Key) => void, capture: boolean): void;
  activeElement?: El | null;
  querySelector(s: string): El | null;
};

/**
 * Web keys on the results (board SearchResultsWeb, design M5): ↑ ↓ move the chosen row, from the field too, and put
 * the keyboard on it; Enter opens the chosen row in its note, from the row, or from the field once ↑ ↓ chose one
 * (`picked`; before that the field's Enter only searches). Esc goes back (the
 * field's own Esc does the same). Read in the capture phase: the field stops its keys before they reach the page.
 * `off`: a sheet or the save sheet is open, and its own keys are left alone. Nothing in the apps.
 */
export function useResultKeys(
  keys: readonly string[],
  at: string | null,
  picked: string | null,
  o: {
    onMove: (key: string) => void;
    onEnter: (key: string) => void;
    onBack: () => void;
  },
  off: boolean,
): void {
  const live = useRef({ keys, at, picked, o, off });
  live.current = { keys, at, picked, o, off };
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const doc = (globalThis as { document?: Doc }).document;
    if (!doc) return;
    const on = (e: Key) => {
      if (e.altKey || e.ctrlKey || e.metaKey || live.current.off) return;
      const { keys: ks, at: now, picked: chose, o: act } = live.current;
      const tag = doc.activeElement?.tagName;
      const row = doc.activeElement?.getAttribute?.('data-srow') ?? null;
      // Inside Ask Rx's pane its own keys rule (Enter sends); only Esc is Search's, to close it.
      if (doc.activeElement?.closest?.(`#${SEARCH_RX_ID}`)) {
        if (e.key === 'Escape') act.onBack();
        return;
      }
      if (tag === 'TEXTAREA') return;
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const next = stepTo(ks, now, e.key === 'ArrowDown' ? 1 : -1);
        if (!next) return;
        e.preventDefault();
        e.stopPropagation();
        act.onMove(next);
        const el = doc.querySelector(`[data-srow=${JSON.stringify(next)}]`);
        el?.focus?.({ preventScroll: true });
        el?.scrollIntoView?.({ block: 'nearest' });
      } else if (e.key === 'Enter' && (row || (tag === 'INPUT' && chose))) {
        // The row's own Enter would only choose it again on two columns: it opens in its note, as the hint says.
        e.preventDefault();
        e.stopPropagation();
        act.onEnter(row ?? chose!);
      } else if (e.key === 'Escape' && tag !== 'INPUT') {
        act.onBack();
      }
    };
    doc.addEventListener('keydown', on, true);
    return () => doc.removeEventListener('keydown', on, true);
  }, []);
}
