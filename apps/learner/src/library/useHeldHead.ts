import { useCallback, useRef, useState } from 'react';
import type { LayoutChangeEvent, NativeScrollEvent, NativeSyntheticEvent } from 'react-native';

/**
 * A phone page's head that folds as its list scrolls (boards LibraryPhoneScrolled, PartPhoneShort): once the Show row in
 * the page would pass under the folded bar (`bar` tall), the bar and a Show row are held over the list, exactly where the
 * page's own has just gone, so nothing jumps. The head above the Show row is measured (`onHead`).
 */
export function useHeldHead(bar: number) {
  const from = useRef<number | null>(null);
  const y = useRef(0);
  const [held, setHeld] = useState(false);
  const place = useCallback(() => setHeld(from.current !== null && y.current > 0 && y.current >= from.current - bar), [bar]);
  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      y.current = e.nativeEvent.contentOffset.y;
      place();
    },
    [place],
  );
  const onHead = useCallback(
    (e: LayoutChangeEvent) => {
      from.current = e.nativeEvent.layout.height;
      place();
    },
    [place],
  );
  return { held, onScroll, onHead };
}
