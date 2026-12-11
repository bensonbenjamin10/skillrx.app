import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

/** Whether this tab has seen a hardware keyboard: once seen, recall's key hints stay for the rest of the visit. */
let seen = false;
const listeners = new Set<(v: boolean) => void>();

function onKey(e: KeyboardEvent) {
  // A modifier alone (a shortcut being started) or an IME composing is not the doctor reaching for recall's keys.
  if (seen || e.isComposing || e.key === 'Shift' || e.key === 'Meta' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Unidentified') return;
  seen = true;
  for (const l of listeners) l(true);
}

/**
 * Recall's key hints show only to a doctor using a hardware keyboard (board "Recall, web" revision 2): on the web, from
 * the first key pressed; never on touch, and never on phone and tablet apps (no keys there).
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
