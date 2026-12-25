import { color, font } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

export const OPEN_MARK = 40;

/** The Rx mark over the moving notes: ringed in white so it holds on any of the sky's colours. Decorative. */
export function OpenMark({ size = OPEN_MARK }: { size?: number }) {
  return (
    <View accessible={false} importantForAccessibility="no-hide-descendants" aria-hidden style={[styles.mark, { width: size, height: size, borderRadius: size / 2, borderWidth: size / 20 }]}>
      <Text allowFontScaling={false} style={[styles.text, { fontSize: size * 0.4, lineHeight: size * 0.5 }]}>Rx</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  mark: { alignItems: 'center', justifyContent: 'center', backgroundColor: color.teal, borderColor: color.onAccent },
  text: { fontFamily: font.headingBold, color: color.onAccent },
});
