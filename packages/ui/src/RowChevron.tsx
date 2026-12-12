import { color } from '@skillrx/tokens';
import { StyleSheet, View } from 'react-native';

/**
 * The chevron at the end of a row that opens something (boards Library*, Path*): one grey, 20 points, a 1.6 stroke,
 * drawn as a turned corner (the app has no icon font). Drawing only: the row's own label says what it opens.
 */
export function RowChevron() {
  return (
    <View style={styles.box} aria-hidden accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={styles.corner} />
    </View>
  );
}

const styles = StyleSheet.create({
  box: { width: 20, height: 20, alignItems: 'center', justifyContent: 'center' },
  corner: { width: 8, height: 8, marginLeft: -4, borderTopWidth: 1.6, borderRightWidth: 1.6, borderColor: color.chevron, transform: [{ rotate: '45deg' }] },
});
