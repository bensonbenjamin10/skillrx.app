import type { Block } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useReaderTheme } from '../theme';
import { PageRef } from './PageRef';
import { Rich } from './Rich';

type TableBlock = Extract<Block, { type: 'table' }>;
/** Below this a column scrolls sideways rather than squeezing its words (wider on a phone, where words wrap sooner). */
const MIN_COLUMN = { phone: 168, wide: 120 } as const;
/** A phone's table that runs on keeps its first column (the row names) still while the rest scrolls under the fade. */
const STICKY_COLUMN = 116;

/** The fade at the right edge of a table that runs on: steps of the card's colour, strongest at the edge. */
const FADE = [0.25, 0.5, 0.75, 0.92];

/**
 * A table on a white card (board "Taster"): column names, then one rich cell per column. A table wider than the column
 * (on a phone, mostly) scrolls sideways, and says so: a scroll bar, and a fade at the right edge until its last column
 * is in view. On a phone the first column (what each row is) stays put while the others scroll.
 */
export function TableView({ block, pageRef }: { block: TableBlock; pageRef: string | null }) {
  const t = useReaderTheme();
  const { contentWidth, layoutClass } = useReaderLayout();
  const phone = layoutClass === 'phone';
  const n = block.columns.length;
  const min = phone ? MIN_COLUMN.phone : MIN_COLUMN.wide;
  // On a phone the first column stands still beside the scrolling rest, when the rest does not fit.
  const sticky = phone && n > 2 && (n - 1) * min > contentWidth - STICKY_COLUMN;
  const view = sticky ? contentWidth - STICKY_COLUMN : contentWidth;
  const width = sticky ? (n - 1) * min : Math.max(contentWidth, n * min);
  const runsOn = width > view + 1;
  const [atEnd, setAtEnd] = useState(false);
  // Row heights across the two halves of a sticky table, so a row lines up on both sides of the seam.
  const [heights, setHeights] = useState<Record<string, number>>({});
  const measure = (key: string) => (e: LayoutChangeEvent) => {
    const h = Math.ceil(e.nativeEvent.layout.height);
    setHeights((m) => (m[key] === h ? m : { ...m, [key]: h }));
  };
  const rowHeight = (j: number) => {
    const h = Math.max(heights[`l${j}`] ?? 0, heights[`r${j}`] ?? 0);
    return h > 0 ? { minHeight: h } : null;
  };
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    setAtEnd(contentOffset.x + layoutMeasurement.width >= contentSize.width - 4);
  };
  const cell = [styles.cell, { borderColor: t.border }];
  const text = { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: t.ink };
  const rows = (from: number, side: 'l' | 'r' | null) => (
    <>
      <View style={styles.row} onLayout={side ? measure(`${side}-1`) : undefined}>
        {block.columns.slice(from, side === 'l' ? 1 : undefined).map((c, i) => (
          <Text key={i} style={[cell, styles.head, { color: t.ink }, side ? rowHeight(-1) : null, from + i === n - 1 && styles.last]}>{c}</Text>
        ))}
      </View>
      {block.rows.map((r, j) => (
        <View key={j} style={[styles.row, side ? rowHeight(j) : null]} onLayout={side ? measure(`${side}${j}`) : undefined}>
          {r.slice(from, side === 'l' ? 1 : undefined).map((c, i) => (
            <View key={i} style={[cell, from + i === r.length - 1 && styles.last, j === block.rows.length - 1 && styles.bottom]}>
              <Rich spans={c} style={side === 'l' ? [text, styles.rowName] : text} />
            </View>
          ))}
        </View>
      ))}
    </>
  );
  const scroller = (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={runsOn}
      onScroll={runsOn ? onScroll : undefined}
      scrollEventThrottle={64}
      accessibilityHint={runsOn ? 'Scroll sideways for more columns' : undefined}
      style={sticky ? styles.fill : [styles.card, { borderColor: t.border, backgroundColor: t.surface }]}
    >
      <View style={{ width }}>{rows(sticky ? 1 : 0, sticky ? 'r' : null)}</View>
    </ScrollView>
  );
  return (
    <View style={styles.wrap}>
      {block.caption ? <Text style={[styles.caption, { color: t.muted }]}>{block.caption}<PageRef label={pageRef} /></Text> : null}
      <View>
        {sticky ? (
          <View style={[styles.card, styles.split, { borderColor: t.border, backgroundColor: t.surface }]}>
            <View style={[styles.stuck, { width: STICKY_COLUMN, borderRightColor: t.control }]}>{rows(0, 'l')}</View>
            {scroller}
          </View>
        ) : (
          scroller
        )}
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
  card: { borderWidth: 1, borderRadius: radius.md, overflow: 'hidden' },
  split: { flexDirection: 'row' },
  stuck: { borderRightWidth: 1 },
  fill: { flex: 1 },
  rowName: { fontFamily: font.uiSemibold },
  row: { flexDirection: 'row' },
  cell: { flex: 1, paddingVertical: 9, paddingHorizontal: 12, borderRightWidth: 1, borderBottomWidth: 1 },
  head: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  last: { borderRightWidth: 0 },
  bottom: { borderBottomWidth: 0 },
  fade: { position: 'absolute', top: 1, bottom: 1, right: 1, flexDirection: 'row', borderTopRightRadius: radius.md, borderBottomRightRadius: radius.md, overflow: 'hidden' },
  fadeStep: { width: 8 },
});
