import { useCallback, useRef, useState, type ComponentRef } from 'react';
import { Platform, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollView, type View } from 'react-native';

type Node = ComponentRef<typeof View>;
/** Past this the part's head has scrolled away and the compact head shows (two fixed states, never sized from the scroll). */
const COMPACT_AT = 200;
/** The compact head's height, with its filter row while a filter is on: a jumped-to section starts under it. */
export const COMPACT_HEAD = 60;
export const COMPACT_HEAD_FILTERED = 108;

/**
 * Where the doctor is in a part's list (rules 3 and 7): the compact head past the part's own head, "You're here" for
 * the Sections drawer (the last section head above the top of the view), and a jump to a section that puts its head
 * at the top, under the compact head. The web scrolls the head into view (its scroller counts the held island); the
 * apps scroll to the head's measured place.
 */
export function usePartJump(filteredHead: boolean) {
  const under = filteredHead ? COMPACT_HEAD_FILTERED : COMPACT_HEAD;
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const heads = useRef(new Map<number, Node>());
  const y = useRef(0);
  const [compact, setCompact] = useState(false);

  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => {
    y.current = e.nativeEvent.contentOffset.y;
    const next = y.current > COMPACT_AT;
    setCompact((c) => (c === next ? c : next));
  }, []);

  const headRef = useCallback(
    (n: number) => (node: Node | null) => {
      if (node) heads.current.set(n, node);
      else heads.current.delete(n);
    },
    [],
  );

  const placeOf = (node: Node): Promise<number | null> =>
    new Promise((done) => {
      if (Platform.OS === 'web') {
        const el = node as unknown as { getBoundingClientRect(): { top: number } };
        const box = (scroll.current as unknown as { getScrollableNode(): { getBoundingClientRect(): { top: number } } } | null)?.getScrollableNode();
        return done(box ? el.getBoundingClientRect().top - box.getBoundingClientRect().top + y.current : null);
      }
      const inner = (scroll.current as unknown as { getInnerViewRef(): Node } | null)?.getInnerViewRef();
      if (!inner) return done(null);
      node.measureLayout(inner, (_x, top) => done(top), () => done(null));
    });

  const jump = useCallback(async (n: number) => {
    const node = heads.current.get(n);
    if (!node) return;
    if (Platform.OS === 'web') {
      (node as unknown as { scrollIntoView(o: object): void }).scrollIntoView({ block: 'start' });
      return;
    }
    const top = await placeOf(node);
    if (top !== null) scroll.current?.scrollTo({ y: Math.max(0, top - under), animated: false });
  }, [under]);

  /** The section whose head is the last above the top of the view (under the compact head), or the first. */
  const here = useCallback(async (): Promise<number | null> => {
    let best: { n: number; top: number } | null = null;
    for (const [n, node] of heads.current) {
      const top = await placeOf(node);
      // A head just jumped to sits under the compact head, with its own top padding: it counts as here.
      if (top !== null && top <= y.current + under + 40 && (!best || top > best.top)) best = { n, top };
    }
    return best?.n ?? null;
  }, [under]);

  const toTop = useCallback(() => scroll.current?.scrollTo({ y: 0, animated: false }), []);
  return { scroll, onScroll, compact, headRef, jump, here, toTop };
}
