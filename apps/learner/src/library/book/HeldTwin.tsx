import { useLayoutEffect, useRef, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Platform, View } from 'react-native';

type Dom = { contains(n: unknown): boolean; querySelectorAll(q: string): ArrayLike<{ focus(o: { preventScroll: boolean }): void }> };
const CONTROLS = '[role="radio"],[role="switch"]';

/**
 * The bar and filter held over a phone's list, twins of the page's own (`useHeldHead`). A filter pressed here can shorten
 * the list so far that this goes; on the web the keyboard then goes on from the same control in the page's own (`twin`).
 */
export function HeldTwin({ twin, children }: { twin: RefObject<ComponentRef<typeof View> | null>; children: ReactNode }) {
  const box = useRef<ComponentRef<typeof View>>(null);
  useLayoutEffect(() => {
    if (Platform.OS !== 'web') return;
    const held = box.current as unknown as Dom | null;
    return () => {
      const focused = (globalThis as unknown as { document: { activeElement: unknown } }).document.activeElement;
      if (!held?.contains(focused)) return;
      const i = Array.from(held.querySelectorAll(CONTROLS)).indexOf(focused as never);
      setTimeout(() => (twin.current as unknown as Dom | null)?.querySelectorAll(CONTROLS)[Math.max(0, i)]?.focus({ preventScroll: true }), 0);
    };
  }, [twin]);
  return <View ref={box}>{children}</View>;
}
