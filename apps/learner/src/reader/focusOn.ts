import type { ComponentRef } from 'react';
import { AccessibilityInfo, Platform, type Text } from 'react-native';

const WEB = Platform.OS === 'web';

/** Puts the keyboard (the web) or the screen reader (the apps) on a line, without scrolling to it. */
export function focusOn(node: ComponentRef<typeof Text> | null): void {
  if (!node) return;
  if (WEB) (node as unknown as { focus?: (o: { preventScroll: boolean }) => void }).focus?.({ preventScroll: true });
  else AccessibilityInfo.sendAccessibilityEvent(node, 'focus');
}
/** A line that takes the keyboard only by script. */
export const TAKES_FOCUS = WEB ? { tabIndex: -1 as const } : null;
/** It shows no ring for it. The web only: Android cannot parse `outlineStyle: none` (R1-167 device check). */
export const NO_RING = WEB ? ({ outlineStyle: 'none' } as object) : null;
