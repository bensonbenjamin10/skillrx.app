import { StyleSheet, View } from 'react-native';
import { FindField } from './book/FindField';
import type { Finding } from './useFinding';

/** The Library's search box in its quiet dress, over a `useFinding`; it takes the room its row has. */
export function FindBox({ find, onSubmit, placeholder }: { find: Finding; onSubmit: () => void; placeholder: string }) {
  return (
    <View style={styles.box}>
      <FindField ref={find.field} quiet value={find.query} onChange={find.setQuery} active={find.finding || find.searching} onFocus={find.start} onCancel={find.cancel} onSubmit={onSubmit} placeholder={placeholder} />
    </View>
  );
}

const styles = StyleSheet.create({ box: { flex: 1, minWidth: 0 } });
