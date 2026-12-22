import type { BlockMark } from '@skillrx/contracts';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle } from 'react-native';
import { useGrown } from '../textSize';
import { MarginMark } from './MarginMark';

/**
 * A box's label line ("Pearl", "Where people go wrong", "Case · …"). `mark`: on a phone the box fills the lane where
 * the margin mark stands beside plain text, so the tick or the dot sits here, at the right end of the label's first
 * line (board ReaderLayout, rule 2). With no mark the line is the label alone, as it always was.
 */
export function BoxLabel({ children, style, mark }: { children: ReactNode; style: StyleProp<TextStyle>; mark?: BlockMark['mark'] }) {
  const grow = useGrown();
  if (!mark) return <Text style={grow(style)}>{children}</Text>;
  return (
    <View style={styles.row}>
      <Text style={[grow(style), styles.words]}>{children}</Text>
      <MarginMark mark={mark} inLabel />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  words: { flex: 1 },
});
