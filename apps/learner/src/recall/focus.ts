import { useEffect, useRef } from 'react';
import { AccessibilityInfo, Platform, type TextStyle } from 'react-native';

/** Lets a plain element (a heading, a label) take focus on the web without becoming a tab stop. */
export const FOCUSABLE_ON_WEB = Platform.OS === 'web' ? ({ tabIndex: -1 } as const) : null;
/** Such an element is a place to read from, not a control: no focus ring is drawn round it (controls keep theirs). */
export const NO_FOCUS_RING = Platform.OS === 'web' ? ({ outlineStyle: 'none' } as unknown as TextStyle) : null;

/**
 * Moves focus to `node`: keyboard focus on the web (the element must be focusable: a button, or `FOCUSABLE_ON_WEB`),
 * the screen reader's focus on phone and tablet. Used where a tap replaces the control the doctor was on (the answer
 * opening, a rating moving to the next card), so focus never falls back to the top of the page.
 */
export function focusNode(node: unknown): void {
  if (!node) return;
  if (Platform.OS === 'web') (node as { focus?: (o?: { preventScroll?: boolean }) => void }).focus?.({ preventScroll: true });
  else AccessibilityInfo.sendAccessibilityEvent(node as Parameters<typeof AccessibilityInfo.sendAccessibilityEvent>[0], 'focus');
}

/** A ref that takes focus once, after the frame it is drawn in, whenever `when` turns true. */
export function useFocusWhen<T>(when: boolean) {
  const ref = useRef<T | null>(null);
  useEffect(() => {
    if (!when) return;
    const id = setTimeout(() => focusNode(ref.current), 0);
    return () => clearTimeout(id);
  }, [when]);
  return ref;
}
