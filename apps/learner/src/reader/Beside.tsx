import { READER_MARGIN, useReaderLayout } from '@skillrx/ui';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

/**
 * A part of the note with something in the margin beside it (boards ReaderSide, ReaderSideAnswered; ADR-0035 §5). The
 * part keeps the column's width and its place in the tree whether or not anything stands beside it, so a panel that
 * takes the margin never starts it afresh. `holds`: the part is at least as tall as what stands beside it; without it,
 * a longer one runs on down the margin. Nothing here may clip: the margin is outside the column.
 */
export function Beside({ aside, holds = true, children }: { aside: ReactNode; holds?: boolean; children: ReactNode }) {
  const { contentWidth, asideWidth } = useReaderLayout();
  const on = !!aside && asideWidth > 0;
  return (
    <View style={on ? styles.row : null}>
      <View style={on ? { width: contentWidth } : null}>{children}</View>
      {on ? <View style={[styles.aside, { width: asideWidth }, holds ? styles.held : { position: 'absolute', left: contentWidth + READER_MARGIN.gap }]}>{aside}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start' },
  // Its first small line stands level with the words' first line.
  aside: { flexShrink: 0, paddingTop: 7 },
  held: { marginLeft: READER_MARGIN.gap },
});
