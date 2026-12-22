import type { Block } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { READER_TABLE, useReaderLayout } from '@skillrx/ui';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent, type TextStyle } from 'react-native';
import { PEN_ON } from '../ink/flag';
import { InkLayer } from '../ink/InkLayer';
import { tableRings } from '../rx/noteMarks';
import { ringOfRow, ringOfTable } from '../rx/ring';
import { RxRing } from '../rx/RxRing';
import { useRings, useRowRings } from '../rx/select';
import { useGrown, useNoteScale } from '../textSize';
import { useReaderTheme } from '../theme';
import { firstColumnShort } from './boxEdge';
import { PageRef } from './PageRef';
import { Rich } from './Rich';
import { TableCards } from './TableCards';
import { tableAsCards, tableColumns } from './tableColumns';
import { useRowBoxes } from './useRowBoxes';

type TableBlock = Extract<Block, { type: 'table' }>;

/** The fade at the right edge of a table that runs on: steps of the card's colour, strongest at the edge. */
const FADE = [0.25, 0.5, 0.75, 0.92];
/** Words wrap between words only, never mid-word and never hyphenated by the browser (every run, nested ones too). */
const WHOLE_WORDS = (Platform.OS === 'web' ? { wordBreak: 'normal', overflowWrap: 'normal', wordWrap: 'normal', hyphens: 'none' } : {}) as TextStyle;

/**
 * A table on a white card (board "Taster"). On a phone, a table whose first column names its rows (`rowHeaders`) and
 * that has three or more columns, or words that need more than the column, is a stack of row cards ({@link TableCards},
 * {@link tableAsCards}); a table of independent columns stays a grid (R4-01), its first column no bolder than the rest. Elsewhere it is a grid
 * whose columns are sized by their words ({@link tableColumns}): it may run past the reading measure, centred on the
 * column, up to the seam's `wideWidth`, and no word is ever broken mid-word. A table wider still scrolls sideways and
 * says so: a fade at the right edge and "Swipe for more ›" until its last column is in view. Where Rx marked the whole
 * table, or a whole row, it gets Rx's ring (boards RxBlockTablePhone, RxBlockRowTablet): round the table and its title
 * line; round a row on the row's own lines, 3 px outside the frame. Nothing inside the table changes.
 */
export function TableView({ block, pageRef, room }: { block: TableBlock; pageRef: string | null; room?: number }) {
  const t = useReaderTheme();
  const layout = useReaderLayout();
  // `room`: the width the table has outside the reader (a pane, a sheet): it fits there or scrolls sideways.
  const { layoutClass } = layout;
  const column = room ?? layout.contentWidth;
  const lane = room === undefined ? layout.markLane : 0;
  const wideWidth = room ?? layout.wideWidth;
  const scale = useNoteScale();
  const grow = useGrown();
  const n = block.columns.length;
  // On a phone the frame runs from margin to margin, into the mark lane (`BlockView` moves the block there), and the
  // first column's words stay on the note's line: `first` is what its side padding lacks (board ReaderLayout, rule 1).
  const contentWidth = column + lane;
  const first = firstColumnShort(lane, styles.card.borderWidth, styles.cell.paddingHorizontal);
  const size = (w: number) => tableColumns(block.columns, block.rows.map((r) => r.cells), w - first, type.label.size, type.caption.size, scale, Platform.OS === 'web');
  const natural = size(contentWidth).natural + first;
  const cards = tableAsCards({ rowHeaders: block.rowHeaders, columns: n, natural, contentWidth, phone: layoutClass === 'phone', cardsFrom: READER_TABLE.cardsFrom });
  const rowNames = block.rowHeaders === true;
  // As wide as the table needs, between the column's measure and the widest the seam allows.
  const view = Math.min(wideWidth + lane, Math.max(contentWidth, natural));
  const widths = size(view).widths.map((w, i) => (i === 0 ? w + first : w));
  const firstPad = first ? { paddingLeft: styles.cell.paddingHorizontal + first } : null;
  const width = widths.reduce((a, b) => a + b, 0);
  const runsOn = width > view + 1;
  const [atEnd, setAtEnd] = useState(false);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    setAtEnd(contentOffset.x + layoutMeasurement.width >= contentSize.width - 4);
  };
  const cell = [styles.cell, { borderColor: t.border }];
  const text = [{ fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: t.ink }, WHOLE_WORDS];
  const { table: whole, rows: rowRings } = tableRings(useRings(block.id), useRowRings(block.id), block.rows.map((r) => r.id));
  const rows = useRowBoxes(block.rows, rowRings.size > 0);
  // Drawn before the rows, so a row's waiting number stands whole on the lit ring's line.
  const tableRing = whole.length > 0 ? <RxRing marks={whole} shape={ringOfTable(!!block.caption)} /> : null;
  // Her ink in the note (R1-166, pen on): as row cards the table is bound to the column, so its ink layer lies over it
  // (no own width); as a grid it lies over the scroll content, moves with the columns and has the grid's own width.
  const inNote = PEN_ON && room === undefined;
  const caption = block.caption ? <Text style={[styles.caption, { color: t.muted, paddingLeft: lane }]}>{block.caption}<PageRef label={pageRef} /></Text> : null;
  if (cards)
    return (
      <View style={styles.wrap}>
        {caption}
        {tableRing}
        <TableCards block={block} rings={rowRings} />
        {inNote ? <InkLayer block={block.id} space="px" /> : null}
      </View>
    );
  const nameLine = type.label.line * scale;
  return (
    <View style={[styles.wrap, { width: view, marginLeft: -(view - contentWidth) / 2 }]}>
      <View style={styles.wrap}>
        {caption}
        {tableRing}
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
              <View style={styles.row} onLayout={(e) => rows.onRow(null, e.nativeEvent.layout.height)}>
                {block.columns.map((c, i) => (
                  <Text key={i} style={grow([cell, { width: widths[i] }, i === 0 && firstPad, styles.head, WHOLE_WORDS, { color: t.ink }, i === n - 1 && styles.last])}>{c}</Text>
                ))}
              </View>
              {block.rows.map((r, j) => (
                <View key={r.id} style={styles.row} onLayout={(e) => rows.onRow(r.id, e.nativeEvent.layout.height)}>
                  {r.cells.map((c, i) => (
                    <View key={i} style={[cell, { width: widths[i] }, i === 0 && firstPad, i === r.cells.length - 1 && styles.last, j === block.rows.length - 1 && styles.bottom]}>
                      <Rich spans={c} spanStyle={WHOLE_WORDS} anchor={{ block: block.id, part: r.id, cell: i }} style={i === 0 && rowNames ? [text, styles.rowName] : text} />
                    </View>
                  ))}
                </View>
              ))}
              {inNote ? <InkLayer block={block.id} space="px" own /> : null}
            </View>
          </ScrollView>
          {runsOn && !atEnd ? (
            <View pointerEvents="none" style={styles.fade}>
              {FADE.map((o) => <View key={o} style={[styles.fadeStep, { backgroundColor: t.surface, opacity: o }]} />)}
            </View>
          ) : null}
          {[...rowRings].map(([id, marks]) => {
            const box = rows.boxOf(id);
            return box ? <RxRing key={id} marks={marks} shape={ringOfRow({ ...box, last: id === block.rows[block.rows.length - 1]?.id, runsOn, pad: styles.cell.paddingVertical, nameLine })} /> : null;
          })}
        </View>
      </View>
      {runsOn && !atEnd ? <Text style={[styles.more, { color: t.muted }]} aria-hidden>Swipe for more ›</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  caption: { fontFamily: font.uiMedium, fontSize: type.caption.size, lineHeight: type.caption.line },
  card: { borderWidth: 1, borderRadius: radius.md, overflow: 'hidden' },
  rowName: { fontFamily: font.uiSemibold },
  row: { flexDirection: 'row' },
  cell: { paddingVertical: 9, paddingHorizontal: 12, borderRightWidth: 1, borderBottomWidth: 1 },
  head: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  last: { borderRightWidth: 0 },
  bottom: { borderBottomWidth: 0 },
  fade: { position: 'absolute', top: 1, bottom: 1, right: 1, flexDirection: 'row', borderTopRightRadius: radius.md, borderBottomRightRadius: radius.md, overflow: 'hidden' },
  fadeStep: { width: 8 },
  more: { alignSelf: 'flex-end', fontFamily: font.uiMedium, fontSize: type.caption.size, lineHeight: type.caption.line },
});
