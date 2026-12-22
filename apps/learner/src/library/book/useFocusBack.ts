import { useEffect, useRef, type ComponentRef, type RefObject } from 'react';
import { Platform, type View } from 'react-native';

/** On the web, when what the keyboard was in closes and leaves it nowhere, it goes back to the button that opened it. */
export function useFocusBack(open: boolean, button: RefObject<ComponentRef<typeof View> | null>): void {
  const was = useRef(open);
  useEffect(() => {
    const closed = was.current && !open;
    was.current = open;
    if (!closed || Platform.OS !== 'web') return;
    const { document } = globalThis as unknown as { document: { activeElement: unknown; body: unknown } };
    if (document.activeElement === document.body) (button.current as unknown as { focus(o: { preventScroll: boolean }): void } | null)?.focus({ preventScroll: true });
  }, [open, button]);
}
