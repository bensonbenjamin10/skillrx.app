import { color, font, numerals, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { bookTally, type ShelfBook } from './shelf';

/** A book's name and the line under it, as every arrangement of the names draws them (`BookNames`, `BookRail`). `brief`: "Today 12 of 86". */
export function BookWords({ book, chosen, brief }: { book: ShelfBook; chosen: boolean; brief?: boolean }) {
  const { dot, today, text } = bookTally(book, chosen);
  return (
    <>
      <Text style={[styles.name, chosen && styles.on]}>{book.title}</Text>
      <View style={styles.line}>
        {dot ? <View style={styles.dot} /> : null}
        {today ? <Text style={styles.today}>Today</Text> : null}
        <Text style={[styles.count, dot && styles.begun]}>{today && brief ? text.replace(/ read$/, '') : text}</Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  name: { fontFamily: font.heading, fontSize: type.body.size, lineHeight: 21, color: color.muted },
  on: { color: color.ink },
  line: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 6, marginTop: 2 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: color.teal },
  today: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.ink },
  count: { fontFamily: font.ui, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.muted, ...numerals },
  begun: { fontFamily: font.uiSemibold, color: color.tealText },
});
