import { Children, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { BUTTON_ROW } from './layout';
import { useButtonRowStacks } from './useLayout';

export interface ButtonRowProps {
  children: ReactNode;
  /** Placement only (a margin). */
  style?: StyleProp<ViewStyle>;
}

/**
 * Two (or more) buttons that share a row, equal widths, the layout seam deciding when they no longer fit: below 360
 * wide they stack, each the full width, in the same order (round 3, A3-08). No screen stacks a pair itself, and no
 * label wraps to two lines or shrinks to fit.
 */
export function ButtonRow({ children, style }: ButtonRowProps) {
  const stacked = useButtonRowStacks();
  return (
    <View style={[stacked ? styles.column : styles.row, style]}>
      {Children.toArray(children).map((c, i) => (
        <View key={i} style={stacked ? styles.full : styles.one}>
          {c}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: BUTTON_ROW.gap },
  column: { flexDirection: 'column', gap: BUTTON_ROW.gap },
  one: { flex: 1 },
  full: { alignSelf: 'stretch' },
});
