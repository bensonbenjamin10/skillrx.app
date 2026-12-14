import { type RefObject, useEffect, useState } from 'react';
import { AccessibilityInfo, findNodeHandle, Platform, type View } from 'react-native';

/**
 * Says something that has just appeared in a video's place, on every platform (review M3): iOS and Android hear it
 * through `announceForAccessibility`; the web through a polite live region that is drawn empty first and filled a
 * moment later (a region inserted together with its words is often not read). With `focus`, the screen reader's focus
 * (and the web's keyboard focus) moves to that view: the player that had it is gone.
 *
 * Returns the words for the web's live region (empty until they are to be said; always empty off the web).
 */
export function useArrival(words: string, focus?: RefObject<View | null>): string {
  const web = Platform.OS === 'web';
  const [said, setSaid] = useState('');
  useEffect(() => {
    if (!web) AccessibilityInfo.announceForAccessibility(words);
    const t = setTimeout(() => {
      if (web) setSaid(words);
      const el = focus?.current as unknown as { focus?: (o?: { preventScroll?: boolean }) => void } | null;
      if (web) el?.focus?.({ preventScroll: true });
      else {
        const node = focus?.current ? findNodeHandle(focus.current) : null;
        if (node) AccessibilityInfo.setAccessibilityFocus(node);
      }
    }, 150);
    return () => clearTimeout(t);
  }, [web, words, focus]);
  return said;
}
