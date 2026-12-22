import { color } from '@skillrx/tokens';
import { StyleSheet, View } from 'react-native';

/** The one mark for "read" on a row (boards PartPhone, LibrarySide, ReaderPhoneContents): a teal tick, 18 points. Drawing only: the row's name says it. */
export function Tick({ tint = color.teal }: { tint?: string }) {
  return (
    <View style={styles.box} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={[styles.tick, { borderColor: tint }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 18, height: 18, alignItems: 'center', justifyContent: 'center' },
  tick: { width: 6, height: 12, marginTop: -4, borderRightWidth: 2, borderBottomWidth: 2, transform: [{ rotate: '45deg' }] },
});
