import type { ReactNode } from 'react';
import { Text, type StyleProp, type TextStyle } from 'react-native';
import { useGrown } from '../textSize';

/** A box's label line ("Pearl", "Where people go wrong", "Case · …"), at the doctor's text size. */
export function BoxLabel({ children, style }: { children: ReactNode; style: StyleProp<TextStyle> }) {
  return <Text style={useGrown()(style)}>{children}</Text>;
}
