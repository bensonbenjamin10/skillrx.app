import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

export interface ListenKeys {
  toggle: () => void;
  skip: (dir: -1 | 1) => void;
  speed: () => void;
  ask: (() => void) | null;
  stop: () => void;
}

/** A key typed into a field (Ask Rx's box, a note) is the field's, never the player's. */
const typing = (e: KeyboardEvent): boolean => {
  const el = e.target as HTMLElement | null;
  return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
};

/**
 * The player's keys on the web while listening (board ListenWeb2's key row): Space pause and play, ← → 15 s,
 * S speed, A ask, Esc stop. Nothing on phone and tablet, and nothing while a field has the keyboard.
 */
export function useListenKeys(active: boolean, keys: ListenKeys) {
  const ref = useRef(keys);
  ref.current = keys;
  useEffect(() => {
    if (!active || Platform.OS !== 'web' || typeof document === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || typing(e)) return;
      const k = ref.current;
      const act =
        e.key === ' ' ? k.toggle
        : e.key === 'ArrowLeft' ? () => k.skip(-1)
        : e.key === 'ArrowRight' ? () => k.skip(1)
        : e.key === 's' || e.key === 'S' ? k.speed
        : (e.key === 'a' || e.key === 'A') && k.ask ? k.ask
        : e.key === 'Escape' ? k.stop
        : null;
      if (!act) return;
      e.preventDefault();
      act();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active]);
}
