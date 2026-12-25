import { hasFinePointer } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { AccessibilityInfo, findNodeHandle, Platform, type Text } from 'react-native';

const WEB = Platform.OS === 'web';

/**
 * A full list opens on its title (or its search, which takes the cursor with a mouse) and gives the focus back to the
 * line that opened it when it closes, chosen or not.
 */
export function useListFocus(search: boolean) {
  const heading = useRef<ComponentRef<typeof Text>>(null);
  // Read as the list is first drawn: once its line is hidden behind it, the focus is already gone.
  const [opener] = useState(() => (WEB ? (document.activeElement as HTMLElement | null) : null));
  useEffect(() => {
    const t = setTimeout(() => {
      if (WEB) {
        if (!(search && hasFinePointer())) (heading.current as unknown as HTMLElement | null)?.focus({ preventScroll: true });
        return;
      }
      const node = heading.current ? findNodeHandle(heading.current) : null;
      if (node) AccessibilityInfo.setAccessibilityFocus(node);
    }, 0);
    return () => {
      clearTimeout(t);
      setTimeout(() => opener?.isConnected && opener.focus({ preventScroll: true }), 0);
    };
  }, []);
  return heading;
}
