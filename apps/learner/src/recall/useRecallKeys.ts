import type { RecallRating } from '@skillrx/contracts';
import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import { isControl, keyAction } from './keys';

/** Listens for those keys on the web while a card is on screen. Phone and tablet have no keyboard shortcut. */
export function useRecallKeys(active: boolean, revealed: boolean, onReveal: () => void, onRate: (r: RecallRating) => void) {
  const latest = useRef({ revealed, onReveal, onRate });
  latest.current = { revealed, onReveal, onRate };
  useEffect(() => {
    if (Platform.OS !== 'web' || !active || typeof document === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      const typing = !!t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable);
      // Esc leaves the answer field (board RecallWeb2: "Esc then Space shows the answer"); what was typed stays.
      if (typing && e.key === 'Escape') {
        t.blur();
        return;
      }
      // A focused control (a button, a link such as "Open in note", a field) answers Space and Enter itself: leave those
      // to it, also when focus is inside one.
      let control = false;
      for (let el: HTMLElement | null = t; el && el !== document.body; el = el.parentElement) if (isControl(el.tagName, el.getAttribute('role'))) control = true;
      const onButton = control && (e.key === ' ' || e.key === 'Enter');
      const a = keyAction(e.key, latest.current.revealed, !typing && !onButton && !e.altKey && !e.ctrlKey && !e.metaKey);
      if (!a) return;
      e.preventDefault();
      if (a.kind === 'reveal') latest.current.onReveal();
      else latest.current.onRate(a.rating);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [active]);
}
