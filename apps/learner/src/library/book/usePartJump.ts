import { useCallback, useEffect, useLayoutEffect, useRef, type ComponentRef } from 'react';
import { Platform, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollView, type View } from 'react-native';

type Node = ComponentRef<typeof View>;
type Box = { getBoundingClientRect(): { top: number } };
/** A head just jumped to sits under the held head with its own top padding: within this it still counts as here. */
const NEAR = 40;

/** Where the doctor was in each part this run of the app (rule 7): the section at the top of the view, or 0 for the part's top. */
const places = new Map<string, number>();

/**
 * Where the doctor is in a part's list (rules 3 and 7): the section whose head has scrolled under the top, "You're here"
 * for Sections, and a jump that puts a section's head at the top, `under` points down where a head is held over the
 * list. Every platform scrolls its own scroller to the head's measured place; nothing outside the list moves. The
 * section at the top is kept per part (`place`) for this run of the app.
 */
export function usePartJump(under: number, place: string) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const heads = useRef(new Map<number, Node>());
  /** Each head's top in the scroller's content, measured when the list's layout changes. */
  const tops = useRef<Array<{ n: number; top: number }>>([]);
  const y = useRef(0);
  const keyRef = useRef(place);
  keyRef.current = place;

  const scroller = () => (scroll.current as unknown as { getScrollableNode?(): Box & { scrollTop: number } } | null)?.getScrollableNode?.();

  const placeOf = (node: Node): Promise<number | null> =>
    new Promise((done) => {
      if (Platform.OS === 'web') {
        const box = scroller();
        return done(box ? (node as unknown as Box).getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop : null);
      }
      const inner = (scroll.current as unknown as { getInnerViewRef(): Node } | null)?.getInnerViewRef();
      if (!inner) return done(null);
      node.measureLayout(inner, (_x, top) => done(top), () => done(null));
    });

  const at = (offset: number, near: number): number | null => {
    let best: number | null = null;
    for (const t of tops.current) if (t.top <= offset + under + near) best = t.n;
    return best;
  };

  const follow = useCallback(() => {
    if (!tops.current.length) return;
    places.set(keyRef.current, at(y.current, NEAR) ?? 0);
  }, [under]);

  const measure = useCallback(async () => {
    const out: Array<{ n: number; top: number }> = [];
    for (const [n, node] of heads.current) {
      const top = await placeOf(node);
      if (top !== null) out.push({ n, top });
    }
    tops.current = out.sort((a, b) => a.top - b.top);
    follow();
  }, [follow]);

  // The list's layout changed (a filter, a run opened, the window turned): measure the heads again, once it settles.
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onListLayout = useCallback(() => {
    if (pending.current) clearTimeout(pending.current);
    pending.current = setTimeout(() => void measure(), 30);
  }, [measure]);
  useEffect(() => () => void (pending.current && clearTimeout(pending.current)), []);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      y.current = e.nativeEvent.contentOffset.y;
      follow();
    },
    [follow],
  );

  const headRef = useCallback(
    (n: number) => (node: Node | null) => {
      if (node) heads.current.set(n, node);
      else heads.current.delete(n);
    },
    [],
  );

  const jump = useCallback(
    async (n: number) => {
      const node = heads.current.get(n);
      if (!node) return;
      const top = await placeOf(node);
      if (top !== null) scroll.current?.scrollTo({ y: Math.max(0, top - under), animated: false });
    },
    [under],
  );

  /** The section whose head is the last above the top of the view (under what is held there), or the part's first. */
  const here = useCallback(async (): Promise<number | null> => {
    await measure();
    return at(y.current, NEAR) ?? tops.current[0]?.n ?? null;
  }, [measure, under]);

  // Another part in the same list: it starts at its own top, and the last part's heads say nothing about it.
  const listed = useRef(place);
  useLayoutEffect(() => {
    if (listed.current === place) return;
    listed.current = place;
    tops.current = [];
    y.current = 0;
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, [place]);

  const toTop = useCallback(() => scroll.current?.scrollTo({ y: 0, animated: false }), []);
  return { scroll, onScroll, onListLayout, headRef, jump, here, toTop };
}

/** The section the doctor left this part at, this run of the app (0 or nothing: its top). */
export const placeIn = (place: string): number | null => places.get(place) || null;
