import { useCallback, useEffect, useLayoutEffect, useRef, type ComponentRef } from 'react';
import { Platform, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollView, type View } from 'react-native';
import { lineOf, placeAt, sectionAt, type Mark, type Place } from './place';

type Node = ComponentRef<typeof View>;
type Box = { getBoundingClientRect(): { top: number } };
/** A head just jumped to sits under the held head with its own top padding: within this it still counts as here. */
const NEAR = 40;
/** How far under the top a note brought into view stands, and how far down its section it may be and still show from the section's head. */
const LEAD = 120;
const WITHIN = 300;

/** Where the doctor was in each part, this run of the app (rule 7). */
const places = new Map<string, Place>();
export const placeIn = (part: string): Place | null => places.get(part) ?? null;

/**
 * Where the doctor is in a part's list (rules 3 and 7): the section whose head has scrolled under the top, "You're here"
 * for Sections, a jump that puts a section's head at the top, `under` points down where a head is held over the list, and
 * the place itself, kept per part (`part`) for this run of the app as a share of its section, so it stands when the rows
 * change height. Every platform scrolls its own scroller to a measured place; nothing outside the list moves. `away`: the
 * scroller shows something else (Find's results), so nothing in it says where she is in the part.
 */
export function usePartJump(under: number, part: string, away: boolean) {
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const heads = useRef(new Map<number, Node>());
  /** The open note's row, where the list lights one. */
  const row = useRef<Node | null>(null);
  /** Each head's top in the scroller's content, measured when the list's layout changes. */
  const tops = useRef<Mark[]>([]);
  const height = useRef(0);
  const y = useRef(0);
  const now = useRef({ part, away, under });
  now.current = { part, away, under };

  const scroller = () => (scroll.current as unknown as { getScrollableNode?(): Box & { scrollTop: number } } | null)?.getScrollableNode?.();

  const placeOf = useCallback(
    (node: Node): Promise<number | null> =>
      new Promise((done) => {
        if (Platform.OS === 'web') {
          const box = scroller();
          return done(box ? (node as unknown as Box).getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop : null);
        }
        const inner = (scroll.current as unknown as { getInnerViewRef(): Node } | null)?.getInnerViewRef();
        if (!inner) return done(null);
        node.measureLayout(inner, (_x, top) => done(top), () => done(null));
      }),
    [],
  );
  const to = useCallback((line: number) => scroll.current?.scrollTo({ y: Math.max(0, line - now.current.under), animated: false }), []);

  const measure = useCallback(async () => {
    const out: Mark[] = [];
    for (const [n, node] of heads.current) {
      const top = await placeOf(node);
      if (top !== null) out.push({ n, top });
    }
    tops.current = out.sort((a, b) => a.top - b.top);
  }, [placeOf]);

  const follow = useCallback(() => {
    if (!now.current.away && height.current > 0) places.set(now.current.part, placeAt(tops.current, height.current, y.current + now.current.under));
  }, []);

  // The list's layout changed (a filter, a run opened, the window turned): measure the heads again, once it settles.
  const pending = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onListLayout = useCallback(
    (e: LayoutChangeEvent) => {
      height.current = e.nativeEvent.layout.height;
      if (pending.current) clearTimeout(pending.current);
      pending.current = setTimeout(() => void measure().then(follow), 30);
    },
    [measure, follow],
  );
  useEffect(() => () => void (pending.current && clearTimeout(pending.current)), []);

  const onScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      if (now.current.away) return;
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
      const top = node ? await placeOf(node) : null;
      if (top !== null) to(top);
    },
    [placeOf, to],
  );

  /** Back to a place, wherever its rows are now. */
  const restore = useCallback(
    async (place: Place) => {
      await measure();
      to(lineOf(tops.current, height.current, place));
    },
    [measure, to],
  );

  /** The open note's row into view: from its section's head when it stands near it, else a little under the top. */
  const reveal = useCallback(async () => {
    const top = row.current ? await placeOf(row.current) : null;
    if (top === null) return;
    await measure();
    const head = [...tops.current].reverse().find((t) => t.top <= top)?.top;
    to(head !== undefined && top - head < WITHIN ? head : top - LEAD);
  }, [measure, placeOf, to]);

  /** The section whose head is the last above the top of the view (under what is held there), or the part's first. */
  const here = useCallback(async (): Promise<number | null> => {
    await measure();
    return sectionAt(tops.current, y.current + now.current.under + NEAR) ?? tops.current[0]?.n ?? null;
  }, [measure]);

  const toTop = useCallback(() => {
    y.current = 0;
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, []);

  // Another part in the same list starts at its own top, and Find's results at theirs: what was measured says nothing about either.
  const listed = useRef(`${part}:${away}`);
  useLayoutEffect(() => {
    const next = `${part}:${away}`;
    if (listed.current === next) return;
    const inFind = away && listed.current.endsWith(':true');
    listed.current = next;
    tops.current = [];
    height.current = 0;
    if (!inFind) toTop();
  }, [part, away, toTop]);

  return { scroll, onScroll, onListLayout, headRef, rowRef: row, jump, restore, reveal, here, toTop };
}
