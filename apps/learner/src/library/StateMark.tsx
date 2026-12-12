import type { NoteState } from '@skillrx/contracts';
import { color } from '@skillrx/tokens';
import { StyleSheet, View } from 'react-native';

/**
 * Where the doctor stands in a note, as a 24-point mark (boards Library*): read a filled circle with a tick; today a
 * ring with a dot; continue a ring half filled; new an empty grey ring. Drawing only: the row's words say the same.
 */
export function StateMark({ state }: { state: NoteState }) {
  return (
    <View style={[styles.mark, state === 'read' ? styles.read : state === 'new' ? styles.fresh : styles.ring]} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {state === 'read' ? <View style={styles.tick} /> : null}
      {state === 'today' ? <View style={styles.dot} /> : null}
      {state === 'continue' ? <View style={styles.half} /> : null}
    </View>
  );
}

const SIZE = 24;

const styles = StyleSheet.create({
  mark: { width: SIZE, height: SIZE, borderRadius: SIZE / 2, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  read: { backgroundColor: color.teal },
  ring: { borderWidth: 2, borderColor: color.teal },
  fresh: { borderWidth: 1.5, borderColor: color.control },
  tick: { width: 6, height: 11, marginTop: -2, borderRightWidth: 2, borderBottomWidth: 2, borderColor: color.onAccent, transform: [{ rotate: '45deg' }] },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: color.teal },
  half: { position: 'absolute', left: 0, top: 0, bottom: 0, width: SIZE / 2 - 2, backgroundColor: color.teal },
});
