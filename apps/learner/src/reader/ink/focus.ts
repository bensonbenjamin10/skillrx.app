import { useCallback, useContext } from 'react';
import { AccessibilityInfo, findNodeHandle, Platform, type TextStyle } from 'react-native';
import { InkContext } from './InkContext';
import { PEN_ON } from './flag';

const web = Platform.OS === 'web';

/** Moves keyboard focus (web) or the screen reader's focus (iOS, Android) to a registered view. */
export function moveFocusTo(node: unknown): void {
  if (!node) return;
  if (web) return void (node as { focus?: (o?: { preventScroll?: boolean }) => void }).focus?.({ preventScroll: true });
  const tag = findNodeHandle(node as Parameters<typeof findNodeHandle>[0]);
  if (tag) AccessibilityInfo.setAccessibilityFocus(tag);
}

/** Whether a press on `node` came from the keyboard (the web: it has the keyboard's ring); never on iOS and Android. */
export const pressedByKeys = (node: unknown): boolean => web && !!(node as { matches?: (s: string) => boolean } | null)?.matches?.(':focus-visible');

/** Says a short line to a screen reader on iOS and Android (on the web the view focus moves to is read instead). */
export function announce(words: string): void {
  if (!web) AccessibilityInfo.announceForAccessibility(words);
}

/** Props that make a text a place focus can go after Delete or Keep it (L4): its ref, and on the web a tabindex of -1 with no ring. */
export interface InkTargetProps {
  ref?: (node: unknown) => void;
  tabIndex?: -1;
  style?: TextStyle;
}

const NONE: InkTargetProps = {};
const NO_RING = (web ? { outlineStyle: 'none' } : {}) as unknown as TextStyle;

function useInkTargetOn(block: string): InkTargetProps {
  const targets = useContext(InkContext)?.targets;
  const ref = useCallback(
    (node: unknown) => {
      if (!targets) return;
      if (node) targets.set(block, node);
      else {
        const was = targets.get(block);
        if (was !== undefined) targets.drop(block, was);
      }
    },
    [targets, block],
  );
  return targets ? { ref, ...(web ? { tabIndex: -1 as const } : {}), style: NO_RING } : NONE;
}

/** A block's place for focus after Delete or Keep it; nothing at all with the pen off. */
export const useInkTarget: (block: string) => InkTargetProps = PEN_ON ? useInkTargetOn : () => NONE;
