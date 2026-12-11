import { useEffect, useState } from 'react';
import { Platform } from 'react-native';
import { isHardwareKey } from './hardwareKey';

/** Whether this tab has seen a hardware keyboard: once seen, recall's key hints stay for the rest of the visit. */
let seen = false;
const listeners = new Set<(v: boolean) => void>();

const finePointer = (): boolean => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(pointer: fine)').matches;

function onKey(e: KeyboardEvent) {
  if (seen || !isHardwareKey(e, finePointer())) return;
  seen = true;
  for (const l of listeners) l(true);
}

/**
 * Recall's key hints show only to a doctor using a hardware keyboard (board "Recall, web" revision 2): on the web, from
 * the first key pressed outside a text field with a fine pointer ({@link isHardwareKey}); never on touch, and never on
 * phone and tablet apps (no keys there).
 */
export function useKeyboardUsed(): boolean {
  const [used, setUsed] = useState(seen);
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    if (seen) return setUsed(true);
    listeners.add(setUsed);
    if (listeners.size === 1) document.addEventListener('keydown', onKey, true);
    return () => {
      listeners.delete(setUsed);
      if (!listeners.size) document.removeEventListener('keydown', onKey, true);
    };
  }, []);
  return used;
}
