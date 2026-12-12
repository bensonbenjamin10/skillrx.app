import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';

interface Keys {
  zoomIn: () => void;
  zoomOut: () => void;
  fit: () => void;
  close: () => void;
}

/** The web's keys in the viewer (board "Picture zoom, web"): + and − zoom, 0 fits, Esc closes. */
export function useZoomKeys(open: boolean, keys: Keys) {
  const latest = useRef(keys);
  latest.current = keys;
  useEffect(() => {
    if (!open || Platform.OS !== 'web' || typeof document === 'undefined') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const k = latest.current;
      const act = e.key === '+' || e.key === '=' ? k.zoomIn : e.key === '-' || e.key === '_' ? k.zoomOut : e.key === '0' ? k.fit : e.key === 'Escape' ? k.close : null;
      if (!act) return;
      e.preventDefault();
      act();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);
}
