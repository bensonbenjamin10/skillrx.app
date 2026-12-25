import { useEffect, useRef, type ComponentRef, type RefObject } from 'react';
import { Platform, type View } from 'react-native';

/** The list is back at its place (`usePartPlace`), and its held bar with it. */
const RESTORED = 200;

/** On the web, when what the keyboard was in closes and leaves it nowhere, it goes back to the button that opened it, once
 * the list is where it was: the one in the bar `held` over the list when that shows, which is the one in view. */
export function useFocusBack(open: boolean, held: RefObject<ComponentRef<typeof View> | null>, button: RefObject<ComponentRef<typeof View> | null>): void {
  const was = useRef(open);
  useEffect(() => {
    const closed = was.current && !open;
    was.current = open;
    if (!closed || Platform.OS !== 'web') return;
    const { document } = globalThis as unknown as { document: { activeElement: unknown; body: unknown } };
    const t = setTimeout(() => {
      if (document.activeElement === document.body) ((held.current ?? button.current) as unknown as { focus(o: { preventScroll: boolean }): void } | null)?.focus({ preventScroll: true });
    }, RESTORED);
    return () => clearTimeout(t);
  }, [open, held, button]);
}
