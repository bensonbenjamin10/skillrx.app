import { color, space } from '@skillrx/tokens';
import { spaceKey, useFontScale } from '@skillrx/ui';
import { useCallback, useEffect, useRef, type ComponentRef } from 'react';
import { type LayoutChangeEvent, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { BookWords } from './BookWords';
import { bookSpoken, type ShelfBook } from './shelf';

/** A name's width once three or more slide on a phone. */
const SLIDE = 148;
const LARGE = 1.4;

/** On the web a mouse press focuses too, and a name it is on must not slide from under it. */
const byKeyboard = (target: unknown): boolean => {
  const el = target as { matches?: (selector: string) => boolean } | null;
  return !el?.matches || el.matches(':focus-visible');
};

/**
 * The names of a subject's books, one of them open (boards "Library: two books in one subject"): `phone` and `pane` share
 * the width between two, and three or more on a phone slide, the open one in view; `wide` sets them from the left. A 3 pt
 * ink line stands under the open one. Everything below belongs to that book.
 */
export function BookNames({ books, chosen, onBook, kind, gutter }: { books: ShelfBook[]; chosen: string | null; onBook: (slug: string) => void; kind: 'phone' | 'wide' | 'pane'; gutter: number }) {
  // Two names in very large text would break mid-word in half a phone's width.
  const large = useFontScale() > LARGE;
  const slides = kind === 'wide' || books.length > 2 || (kind === 'phone' && large);
  const scroll = useRef<ComponentRef<typeof ScrollView>>(null);
  const width = useRef(0);
  const from = useRef(0);
  const places = useRef(new Map<string, { x: number; width: number }>());
  // A name's place is counted from the row, which starts a gutter in.
  const bring = useCallback((slug: string | null) => {
    const at = slug === null ? undefined : places.current.get(slug);
    if (!at || !width.current) return;
    // A name wholly in view stays where it is.
    const right = at.x + at.width + 2 * gutter - width.current;
    const x = right > from.current ? right : at.x < from.current ? at.x : null;
    if (x !== null) scroll.current?.scrollTo({ x: Math.max(0, x), animated: false });
  }, [gutter]);
  const show = useCallback(() => bring(chosen), [bring, chosen]);
  useEffect(show, [show]);
  const names = (
    <View accessibilityRole="radiogroup" accessibilityLabel="Book" style={[styles.row, { columnGap: kind === 'wide' ? space.xxxl : kind === 'pane' ? space.md : space.lg }]}>
      {books.map((b) => {
        const on = b.slug === chosen;
        const go = () => (on ? undefined : onBook(b.slug));
        return (
          <Pressable
            key={b.slug}
            accessibilityRole="radio"
            accessibilityState={{ checked: on }}
            aria-checked={on}
            accessibilityLabel={bookSpoken(b)}
            onPress={go}
            {...spaceKey(go)}
            onFocus={slides ? (e) => byKeyboard(e.target) && bring(b.slug) : undefined}
            onLayout={slides ? (e: LayoutChangeEvent) => {
              places.current.set(b.slug, e.nativeEvent.layout);
              if (on) show();
            } : undefined}
            style={({ pressed }) => [styles.book, kind === 'wide' || (slides && large) ? null : slides ? styles.slide : styles.share, pressed && styles.pressed]}
          >
            <BookWords book={b} chosen={on} brief />
            {on ? <View style={styles.under} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
  if (!slides) return <View style={[styles.rule, { paddingHorizontal: gutter }]}>{names}</View>;
  return (
    <ScrollView
      ref={scroll}
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      style={[styles.rule, styles.still]}
      contentContainerStyle={{ paddingHorizontal: gutter }}
      scrollEventThrottle={16}
      onScroll={(e) => {
        from.current = e.nativeEvent.contentOffset.x;
      }}
      onLayout={(e) => {
        width.current = e.nativeEvent.layout.width;
        show();
      }}
    >
      {names}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  rule: { borderBottomWidth: 1, borderBottomColor: color.line },
  // A sideways list inside a page takes its own height, never the page's.
  still: { flexGrow: 0 },
  row: { flexDirection: 'row' },
  book: { minHeight: 44, justifyContent: 'space-between', paddingTop: space.sm, paddingBottom: 10 },
  share: { flex: 1, minWidth: 0 },
  slide: { width: SLIDE },
  under: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 3, backgroundColor: color.ink },
  pressed: { opacity: 0.7 },
});
