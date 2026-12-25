import { color, font, space, type } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

/** The name over one choice, with room at its right for a small control. */
export function PickLabel({ children, right }: { children: string; right?: ReactNode }) {
  return (
    <View style={styles.row}>
      <Text accessibilityRole="header" aria-level={2} style={styles.text}>{children}</Text>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: space.md, marginBottom: 6, minHeight: type.label.line },
  text: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line, color: color.ink },
});
