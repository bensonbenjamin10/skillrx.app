import type { BlockMark } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';

/**
 * The quiet mark left of a block (canon 07 part 4): a teal tick where the doctor knew it, an amber dot where they
 * missed it. Nothing else changes: the block is never hidden, folded or moved. `inLabel`: drawn in a box's label line,
 * at its right end, where the box fills the lane the mark would stand in (a phone; board ReaderLayout, rule 2).
 */
export function MarginMark({ mark, inLabel = false }: { mark: BlockMark['mark'] | undefined; inLabel?: boolean }) {
  const t = useReaderTheme();
  if (!mark) return null;
  return mark === 'knew' ? (
    <Text accessible accessibilityLabel="You knew this" style={[inLabel ? styles.tickInLabel : styles.tick, { color: t.teal }]}>✓</Text>
  ) : (
    <View accessible accessibilityLabel="You missed this; it is worth a second look" style={[inLabel ? styles.dotInLabel : styles.dot, { backgroundColor: t.amber }]} />
  );
}

const styles = StyleSheet.create({
  tick: { position: 'absolute', left: -24, top: 4, fontFamily: font.uiSemibold, fontSize: type.label.size },
  dot: { position: 'absolute', left: -21, top: 10, width: 9, height: 9, borderRadius: 5 },
  tickInLabel: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  // Beside the label's first line (13 on 18, or 12 on 16), also where the label wraps.
  dotInLabel: { width: 9, height: 9, borderRadius: 5, marginTop: 4 },
});
