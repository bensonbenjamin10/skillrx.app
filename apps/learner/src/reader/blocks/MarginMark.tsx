import type { BlockMark } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

/**
 * The quiet mark left of a block (canon 07 part 4): a teal tick where the doctor knew it, an amber dot where they
 * missed it. Nothing else changes: the block is never hidden, folded or moved.
 */
export function MarginMark({ mark }: { mark: BlockMark['mark'] | undefined }) {
  const t = useReaderTheme();
  if (!mark) return null;
  return mark === 'knew' ? (
    <Text accessible accessibilityLabel="You knew this" style={[styles.tick, { color: t.teal }]}>✓</Text>
  ) : (
    <View accessible accessibilityLabel="You missed this; it is worth a second look" style={[styles.dot, { backgroundColor: t.amber }]} />
  );
}

const styles = StyleSheet.create({
  tick: { position: 'absolute', left: -24, top: 4, fontFamily: font.uiSemibold, fontSize: type.label.size },
  dot: { position: 'absolute', left: -21, top: 10, width: 9, height: 9, borderRadius: 5 },
});
