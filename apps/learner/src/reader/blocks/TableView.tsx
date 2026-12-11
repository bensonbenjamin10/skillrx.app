import type { Block } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useReaderTheme } from '../theme';
import { PageRef } from './PageRef';
import { Rich } from './Rich';

type TableBlock = Extract<Block, { type: 'table' }>;
/** Below this a column scrolls sideways rather than squeezing its words. */
const MIN_COLUMN = 120;

/** The fade at the right edge of a table that runs on: steps of the card's colour, strongest at the edge. */
const FADE = [0.25, 0.5, 0.75, 0.92];

/**
 * A table on a white card (board "Taster"): column names, then one rich cell per column. A table wider than the column
 * (on a phone, mostly) scrolls sideways, and says so: a scroll bar, and a fade at the right edge until its last column
 * is in view.
 */
export function TableView({ block, pageRef }: { block: TableBlock; pageRef: string | null }) {
  const t = useReaderTheme();
  const { contentWidth } = useReaderLayout();
  const width = Math.max(contentWidth, block.columns.length * MIN_COLUMN);
  const runsOn = width > contentWidth + 1;
  const [atEnd, setAtEnd] = useState(false);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    setAtEnd(contentOffset.x + layoutMeasurement.width >= contentSize.width - 4);
  };
  const cell = [styles.cell, { borderColor: t.border }];
  const text = { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: t.ink };
  return (
    <View style={styles.wrap}>
      {block.caption ? <Text style={[styles.caption, { color: t.muted }]}>{block.caption}<PageRef label={pageRef} /></Text> : null}
      <View>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={runsOn}
          onScroll={runsOn ? onScroll : undefined}
          scrollEventThrottle={64}
          accessibilityHint={runsOn ? 'Scroll sideways for more columns' : undefined}
          style={[styles.card, { borderColor: t.border, backgroundColor: t.surface }]}
        >
          <View style={{ width }}>
            <View style={styles.row}>
              {block.columns.map((c, i) => (
                <Text key={i} style={[cell, styles.head, { color: t.ink }, i === block.columns.length - 1 && styles.last]}>{c}</Text>
              ))}
            </View>
            {block.rows.map((r, j) => (
              <View key={j} style={styles.row}>
                {r.map((c, i) => (
                  <View key={i} style={[cell, i === r.length - 1 && styles.last, j === block.rows.length - 1 && styles.bottom]}>
                    <Rich spans={c} style={text} />
                  </View>
                ))}
              </View>
            ))}
          </View>
        </ScrollView>
        {runsOn && !atEnd ? (
          <View pointerEvents="none" style={styles.fade}>
            {FADE.map((o) => <View key={o} style={[styles.fadeStep, { backgroundColor: t.surface, opacity: o }]} />)}
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  caption: { fontFamily: font.uiMedium, fontSize: type.caption.size, lineHeight: type.caption.line },
  card: { borderWidth: 1, borderRadius: radius.md },
  row: { flexDirection: 'row' },
  cell: { flex: 1, paddingVertical: 9, paddingHorizontal: 12, borderRightWidth: 1, borderBottomWidth: 1 },
  head: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  last: { borderRightWidth: 0 },
  bottom: { borderBottomWidth: 0 },
  fade: { position: 'absolute', top: 1, bottom: 1, right: 1, flexDirection: 'row', borderTopRightRadius: radius.md, borderBottomRightRadius: radius.md, overflow: 'hidden' },
  fadeStep: { width: 8 },
});
