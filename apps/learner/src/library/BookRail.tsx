import { color, space } from '@skillrx/tokens';
import { spaceKey } from '@skillrx/ui';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import { BookNames } from './BookNames';
import { BookWords } from './BookWords';
import { bookSpoken, type ShelfBook } from './shelf';

// The apps' pane already starts under the status bar.
const web = Platform.OS === 'web';

/**
 * The names of a subject's books at the top of the parts pane (boards Side, SideThree, Web): two share its width; three or
 * more are rows across it, a 3 pt ink line down the side of the open one.
 */
export function BookRail({ books, chosen, onBook, gutter }: { books: ShelfBook[]; chosen: string | null; onBook: (slug: string) => void; gutter: number }) {
  if (books.length < 3)
    return (
      <View style={{ paddingTop: web ? space.xl : 6 }}>
        <BookNames books={books} chosen={chosen} onBook={onBook} kind="pane" gutter={gutter} />
      </View>
    );
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="Book" style={[styles.rows, web && styles.low]}>
      {books.map((b) => {
        const on = b.slug === chosen;
        const go = () => (on ? undefined : onBook(b.slug));
        return (
          <Pressable key={b.slug} accessibilityRole="radio" accessibilityState={{ checked: on }} aria-checked={on} accessibilityLabel={bookSpoken(b)} onPress={go} {...spaceKey(go)} style={({ pressed }) => [styles.book, { paddingHorizontal: gutter }, pressed && styles.pressed]}>
            <BookWords book={b} chosen={on} />
            {on ? <View style={styles.side} /> : null}
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  rows: { paddingBottom: space.sm, borderBottomWidth: 1, borderBottomColor: color.line },
  low: { paddingTop: 13 },
  book: { minHeight: 44, justifyContent: 'center', paddingVertical: 7 },
  side: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 3, backgroundColor: color.ink },
  pressed: { opacity: 0.7 },
});
