import { openNotes } from '@skillrx/tokens';
import { StyleSheet, View } from 'react-native';

/** The lines of a page that are not spelled out; the first in highlighter where the note has been read. */
export function Bones({ n, read = false, right = false }: { n: number; read?: boolean; right?: boolean }) {
  return (
    <View style={styles.lines}>
      {Array.from({ length: n }, (_, i) => (
        <View key={i} style={[styles.line, read && i === 0 ? styles.read : null, right && i === 0 && read ? styles.right : null]} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  lines: { gap: 12, paddingTop: 12 },
  line: { height: 7, borderRadius: 4, backgroundColor: openNotes.tileDeep },
  read: { width: '62%', backgroundColor: openNotes.sun },
  right: { alignSelf: 'flex-end' },
});
