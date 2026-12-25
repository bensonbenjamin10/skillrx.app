import { StyleSheet, View } from 'react-native';

/** After a link that opens something below it: down, and up while it is open (board Side). Decorative: the link says which. */
export function FoldChevron({ open, tint }: { open: boolean; tint: string }) {
  return (
    <View aria-hidden style={styles.box}>
      <View style={[styles.corner, { borderColor: tint }, open ? styles.up : styles.down]} />
    </View>
  );
}

const styles = StyleSheet.create({
  // Tucked against the label, inside the button's own gap.
  box: { width: 10, height: 10, marginLeft: -2, alignItems: 'center', justifyContent: 'center' },
  corner: { width: 7, height: 7, borderRightWidth: 1.6, borderBottomWidth: 1.6 },
  down: { marginTop: -4, transform: [{ rotate: '45deg' }] },
  up: { marginTop: 4, transform: [{ rotate: '225deg' }] },
});
