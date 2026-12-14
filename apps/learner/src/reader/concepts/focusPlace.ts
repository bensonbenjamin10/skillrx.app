import { Platform } from 'react-native';

const web = Platform.OS === 'web';
type Focusable = { focus?: (o?: { preventScroll?: boolean }) => void; setAttribute?: (k: string, v: string) => void; hasAttribute?: (k: string) => boolean };

/** The web: the keys go back to an element without moving the note (the way back has already put it in place). */
export function focusQuietly(el: unknown): void {
  if (!web || !el) return;
  (el as Focusable).focus?.({ preventScroll: true });
}

/**
 * The web: after "Go to section" the keys go to the block it is taught in (its first part Ask Rx can be asked about),
 * so Tab carries on from there and not from the term far above it.
 */
export function focusBlock(block: string): void {
  if (!web || typeof document === 'undefined') return;
  const el = document.querySelector(`[data-rxb="${CSS.escape(block)}"]`) as Focusable | null;
  if (!el) return;
  if (!el.hasAttribute?.('tabindex')) el.setAttribute?.('tabindex', '-1');
  el.focus?.({ preventScroll: true });
}
