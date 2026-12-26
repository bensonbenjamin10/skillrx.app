'use client';

import { useSyncExternalStore } from 'react';

const QUERY = '(prefers-reduced-motion: reduce)';
const watch = (tell: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener('change', tell);
  return () => m.removeEventListener('change', tell);
};

/** Whether the visitor asked for less motion. On the server, and in the first paint: no. */
export const useReducedMotion = (): boolean => useSyncExternalStore(watch, () => window.matchMedia(QUERY).matches, () => false);
