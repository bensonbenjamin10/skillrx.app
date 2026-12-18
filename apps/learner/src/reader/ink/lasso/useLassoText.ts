import { useContext, useEffect, useMemo, useRef } from 'react';
import type { TextLayoutEvent } from 'react-native';
import { anchorKey, type PartAnchor } from '../../rx/anchor';
import type { MarkLines } from '../../rx/useMarkLines';
import type { ViewNode } from '../../useReaderActions';
import { LassoTextsContext } from './texts';
import type { TextLine } from './words';

/**
 * A part's `Text` as the lasso sees it (R1-169): registered with its lines while the pen's surface is round the note,
 * so a loop can find the words and marks in it. Shares the `Text`'s ref and layout with Rx's numbers (`useMarkLines`).
 * Returns `lined` untouched where there is no lasso (the pen off, the web) or no part.
 */
export function useLassoText(anchor: PartAnchor | undefined, text: string, lined: MarkLines | null): MarkLines | null {
  const texts = useContext(LassoTextsContext);
  const own = useRef<ViewNode | null>(null);
  const lines = useRef<readonly TextLine[]>([]);
  const ref = lined?.ref ?? own;
  const now = useRef(ref);
  now.current = ref;
  const key = anchor ? anchorKey(anchor) : null;
  const at = useRef(anchor);
  at.current = anchor;
  useEffect(() => {
    if (!texts || !key || !at.current) return;
    const entry = { anchor: at.current, text, view: () => now.current.current, lines: () => lines.current };
    texts.set(key, entry);
    return () => texts.drop(key, entry);
  }, [texts, key, text]);
  const onLined = lined?.onTextLayout;
  const onTextLayout = useMemo(
    () => (e: TextLayoutEvent) => {
      lines.current = e.nativeEvent.lines;
      onLined?.(e);
    },
    [onLined],
  );
  return texts && key ? { ref, onTextLayout } : lined;
}
