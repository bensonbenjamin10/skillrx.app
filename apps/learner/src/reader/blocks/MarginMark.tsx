import type { BlockMark } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { besideWords } from '../rx/lane';
import { useReaderTheme } from '../theme';

/**
 * The quiet mark left of a block (canon 07 part 4): a teal tick where the doctor knew it, an amber dot where they
 * missed it. Nothing else changes: the block is never hidden, folded or moved. It stands in the gutter at every size, by
 * `besideWords`. `drop`: how far down it stands, under one of Rx's numbers that has its place (`markDrop`).
 */
export function MarginMark({ mark, drop = 0 }: { mark: BlockMark['mark'] | undefined; drop?: number }) {
  const t = useReaderTheme();
  const { gutter } = useReaderLayout();
  if (!mark) return null;
  return mark === 'knew' ? (
    <Text accessible accessibilityLabel="You knew this" style={[styles.tick, { left: besideWords(gutter, TICK, 24), color: t.teal }, drop ? { top: TICK_TOP + drop } : null]}>✓</Text>
  ) : (
    <View accessible accessibilityLabel="You missed this; it is worth a second look" style={[styles.dot, { left: besideWords(gutter, DOT, 21), backgroundColor: t.amber }, drop ? { top: DOT_TOP + drop } : null]} />
  );
}

/** How wide each is drawn (the tick at the label's size). */
const TICK = 12;
const DOT = 9;
const TICK_TOP = 4;
const DOT_TOP = 10;

const styles = StyleSheet.create({
  tick: { position: 'absolute', top: TICK_TOP, fontFamily: font.uiSemibold, fontSize: type.label.size },
  dot: { position: 'absolute', top: DOT_TOP, width: DOT, height: DOT, borderRadius: 5 },
});
