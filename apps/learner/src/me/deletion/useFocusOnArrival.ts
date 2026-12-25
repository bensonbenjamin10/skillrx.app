import { type ComponentRef, useEffect, useRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Platform, type Text, type TextStyle } from 'react-native';

/** On the web a heading takes focus only with a tabindex; -1 keeps it out of the Tab order.  */
export const FOCUSABLE = Platform.OS === 'web' ? ({ tabIndex: -1 } as const) : {};
/** Chromium draws its focus ring on a tabindex -1 heading unless the outline style is none (web-shell lesson). */
export const NO_RING = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

/**
 * Puts focus (and a screen reader) on a screen's title once it opens: after the ask, the signed-out screen's title is
 * the first thing heard (spec, "For the build"). `on` false: it stays where it is.
 */
export function useFocusOnArrival(on = true) {
  const ref = useRef<ComponentRef<typeof Text>>(null);
  useEffect(() => {
    if (!on) return;
    const t = setTimeout(() => {
      const el = ref.current as unknown as { focus?: (o?: { preventScroll?: boolean }) => void } | null;
      if (Platform.OS === 'web') el?.focus?.({ preventScroll: true });
      else {
        const node = ref.current ? findNodeHandle(ref.current) : null;
        if (node) AccessibilityInfo.setAccessibilityFocus(node);
      }
    }, 0);
    return () => clearTimeout(t);
  }, [on]);
  return ref;
}
