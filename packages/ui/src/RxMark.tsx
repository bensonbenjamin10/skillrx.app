import { color, font } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';

export interface RxMarkProps {
  /** 24: inline beside a line Rx says. 32: the brand mark and Rx's chat bubbles. */
  size?: 24 | 32;
  /** Keep the space but draw nothing (a follow-up bubble keeps its indent). */
  hidden?: boolean;
}

const SIZE = { 24: { radius: 7, font: 10 }, 32: { radius: 10, font: 12 } } as const;

/** The teal Rx mark: one drawing, two sizes, everywhere Rx appears. Decorative: the words beside it say who speaks. */
export function RxMark({ size = 24, hidden }: RxMarkProps) {
  const s = SIZE[size];
  return (
    <View
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={[styles.mark, { width: size, height: size, borderRadius: s.radius }, hidden && styles.hidden]}
    >
      {hidden ? null : <Text style={[styles.text, { fontSize: s.font }]}>Rx</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  mark: { backgroundColor: color.teal, alignItems: 'center', justifyContent: 'center' },
  hidden: { backgroundColor: 'transparent' },
  text: { color: color.onAccent, fontFamily: font.headingBold },
});
