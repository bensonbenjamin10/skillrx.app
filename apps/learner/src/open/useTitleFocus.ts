import { useFocusEffect } from 'expo-router';
import { useCallback, useRef, type ComponentRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Platform, type Text } from 'react-native';

/** The page as it first loads is read from its top; from then on each step is met at its title. */
let met = false;
/** The next step is reached from inside the app (the first win), so its title is met too. */
export const meetTitles = (): void => {
  met = true;
};

/**
 * Moves the keyboard and a screen reader to a step's title each time the step comes to the front, so a new question is
 * heard. A field that takes the cursor itself (the number, the code) keeps it.
 */
export function useTitleFocus() {
  const ref = useRef<ComponentRef<typeof Text>>(null);
  useFocusEffect(
    useCallback(() => {
      if (!met) {
        met = true;
        return;
      }
      const t = setTimeout(() => {
        if (Platform.OS !== 'web') {
          const node = ref.current ? findNodeHandle(ref.current) : null;
          if (node) AccessibilityInfo.setAccessibilityFocus(node);
          return;
        }
        const at = document.activeElement;
        if (at && at !== document.body && at.getClientRects().length) return;
        (ref.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
      }, 60);
      return () => clearTimeout(t);
    }, []),
  );
  return ref;
}
