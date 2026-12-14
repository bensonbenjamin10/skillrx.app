import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

export interface ListenKeys {
  toggle: () => void;
  skip: (dir: -1 | 1) => void;
  speed: () => void;
  ask: (() => void) | null;
  stop: () => void;
  /** The speed menu is open: Esc closes it, and no other key acts. */
  menu: { open: boolean; close: () => void };
}

/** A key typed into a field (Ask Rx's box, a note) is the field's, never the player's. */
const typing = (el: HTMLElement | null): boolean => !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));

/** Focus inside a sheet, a dialog or a menu (Ask Rx, the theme picker): its keys are its own, Esc closes it first (review L6). */
const insideLayer = (el: HTMLElement | null): boolean => !!el?.closest?.('[role="dialog"],[aria-modal="true"],[role="menu"],[role="listbox"]');

/**
 * The player's keys on the web while listening (board ListenWeb2's key row): Space pause and play, ← → 15 s,
 * S speed, A ask, Esc stop. Nothing on phone and tablet, nothing while a field has the keyboard, and nothing while a
 * sheet or menu holds the focus. Read before the page's own handlers (capture), so Space pauses even when a player
 * button has the focus, instead of pressing that button again (review U8).
 */
export function useListenKeys(active: boolean, keys: ListenKeys) {
  const ref = useRef(keys);
  ref.current = keys;
  useEffect(() => {
    if (!active || Platform.OS !== 'web' || typeof document === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || typing(el)) return;
      const k = ref.current;
      if (k.menu.open) {
        if (e.key !== 'Escape' || e.type !== 'keydown') return;
        e.preventDefault();
        e.stopPropagation();
        return k.menu.close();
      }
      if (insideLayer(el)) return;
      const space = e.key === ' ' || e.code === 'Space';
      // A focused button would press itself on Space's keyup: the player takes both halves of the key.
      if (e.type === 'keyup') {
        if (space) {
          e.preventDefault();
          e.stopPropagation();
        }
        return;
      }
      const act =
        space ? k.toggle
        : e.key === 'ArrowLeft' ? () => k.skip(-1)
        : e.key === 'ArrowRight' ? () => k.skip(1)
        : e.key === 's' || e.key === 'S' ? k.speed
        : (e.key === 'a' || e.key === 'A') && k.ask ? k.ask
        : e.key === 'Escape' ? k.stop
        : null;
      if (!act) return;
      e.preventDefault();
      e.stopPropagation();
      act();
    };
    document.addEventListener('keydown', onKey, true);
    document.addEventListener('keyup', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('keyup', onKey, true);
    };
  }, [active]);
}
