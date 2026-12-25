import { color, font, radius, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { CORRECTED_SINCE } from '../words';

/** On an update that was put right after this doctor read it (board CorrectedFeed), until they open it again. */
export function CorrectedPill() {
  return (
    <View style={styles.pill}>
      <Text style={styles.text}>{CORRECTED_SINCE}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', backgroundColor: color.amberTint, borderRadius: radius.sm, paddingHorizontal: 9, paddingVertical: 4 },
  text: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: color.amberText },
});
