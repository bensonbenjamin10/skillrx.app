import { color, font, type } from '@skillrx/tokens';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { KeyCap } from '../../../recall/KeyCap';

/** The web's hint while Ask Rx is in Search's pane (rule 21), at the top right: "Enter send · Esc close Ask Rx". Nothing in the apps. */
export function SearchRxKeys() {
  if (Platform.OS !== 'web') return null;
  return (
    <View style={styles.row} aria-hidden>
      <KeyCap k="Enter" tint={color.textSecondary} />
      <Text style={styles.text}>send ·</Text>
      <KeyCap k="Esc" tint={color.textSecondary} />
      <Text style={styles.text}>close Ask Rx</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  text: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: type.small.line, color: color.textSecondary },
});
