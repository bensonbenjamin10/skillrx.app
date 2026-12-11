import type { Block } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { READER_TABLE, useReaderLayout } from '@skillrx/ui';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View, type LayoutChangeEvent, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { useReaderTheme } from '../theme';
import { PageRef } from './PageRef';
import { Rich } from './Rich';

type TableBlock = Extract<Block, { type: 'table' }>;
import { tableRowLabel } from './tableLabel';

const { minColumn: MIN_COLUMN, stickyColumn: STICKY_COLUMN } = READER_TABLE;
/** Drawn, but not read: a screen reader hears a split table row by row from {@link tableRowLabel} instead. */
const UNREAD = { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

/** The fade at the right edge of a table that runs on: steps of the card's colour, strongest at the edge. */
const FADE = [0.25, 0.5, 0.75, 0.92];

/**
 * A table on a white card (board "Taster"): column names, then one rich cell per column. A table wider than the column
 * (on a phone, mostly) scrolls sideways, and says so: a scroll bar, and a fade at the right edge until its last column
 * is in view. On a phone the first column (what each row is) stays put while the others scroll; there the two drawn
 * halves are hidden from screen readers and each row is read whole, in order (row name, then each column and value).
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
  // Row heights across the two halves of a sticky table, so a row lines up on both sides of the seam. Measured for one
  // column width: a new width (rotation, a resized window) starts over, and the halves remount (keyed by the width) so
  // every row reports its height afresh rather than keeping one forced by the old width.
  const [heights, setHeights] = useState<{ width: number; m: Record<string, number> }>({ width: contentWidth, m: {} });
  const measure = (key: string) => (e: LayoutChangeEvent) => {
    const h = Math.ceil(e.nativeEvent.layout.height);
    setHeights((s) => (s.width !== contentWidth ? { width: contentWidth, m: { [key]: h } } : s.m[key] === h ? s : { ...s, m: { ...s.m, [key]: h } }));
  };
  const rowHeight = (j: number) => {
    const m = heights.width === contentWidth ? heights.m : {};
    const h = Math.max(m[`l${j}`] ?? 0, m[`r${j}`] ?? 0);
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
      <View style={styles.row} onLayout={side ? measure(`${side}-1`) : undefined} {...(side ? UNREAD : null)}>
        {block.columns.slice(from, side === 'l' ? 1 : undefined).map((c, i) => (
          <Text key={i} style={[cell, styles.head, { color: t.ink }, side ? rowHeight(-1) : null, (side === 'l' || from + i === n - 1) && styles.last]}>{c}</Text>
        ))}
      </View>
      {block.rows.map((r, j) => {
        // The still half's row is the one a screen reader stops on, read whole; its drawn cell is not read again.
        const label = side === 'l' ? tableRowLabel(block.columns, r) : undefined;
        return (
          <View key={j} style={[styles.row, side ? rowHeight(j) : null]} onLayout={side ? measure(`${side}${j}`) : undefined} accessible={side === 'l'} accessibilityLabel={label}>
            {r.slice(from, side === 'l' ? 1 : undefined).map((c, i) => (
              <View key={i} style={[cell, (side === 'l' || from + i === r.length - 1) && styles.last, j === block.rows.length - 1 && styles.bottom]} {...(side ? UNREAD : null)}>
                <Rich spans={c} style={side === 'l' ? [text, styles.rowName] : text} />
              </View>
            ))}
            {label && Platform.OS === 'web' ? <Text style={styles.spoken}>{label}</Text> : null}
          </View>
        );
      })}
    </>
  );
  const scroller = (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={runsOn}
      onScroll={runsOn ? onScroll : undefined}
      scrollEventThrottle={64}
      accessibilityHint={runsOn && !sticky ? 'Scroll sideways for more columns' : undefined}
      {...(sticky ? UNREAD : null)}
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
          <View key={contentWidth} style={[styles.card, styles.split, { borderColor: t.border, backgroundColor: t.surface }]}>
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
  /** The web's spoken row (a div's label alone is not read there): in the reading order, drawn as nothing. */
  spoken: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', color: 'transparent' },
});
