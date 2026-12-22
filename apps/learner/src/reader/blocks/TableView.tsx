import type { Block } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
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
import { PageRef } from './PageRef';
import { Rich } from './Rich';
import { TableRows } from './TableRows';
import { tableAsRows, tableColumns } from './tableColumns';
import { useRowBoxes } from './useRowBoxes';

type TableBlock = Extract<Block, { type: 'table' }>;

/** The fade at the right edge of a table that runs on: steps of the card's colour, strongest at the edge. */
const FADE = [0.25, 0.5, 0.75, 0.92];
/** Words wrap between words only, never mid-word and never hyphenated by the browser (every run, nested ones too). */
const WHOLE_WORDS = (Platform.OS === 'web' ? { wordBreak: 'normal', overflowWrap: 'normal', wordWrap: 'normal', hyphens: 'none' } : {}) as TextStyle;

/**
 * A table (boards ReaderPhoneTable, ReaderUpright). On a phone, a table whose first column names its rows (`rowHeaders`)
 * and that has three or more columns, or words that need more than the column, is rows from edge to edge
 * ({@link TableRows}, {@link tableAsRows}); a table of independent columns stays a grid (R4-01), its first column no
 * bolder than the rest. Elsewhere it is a grid whose columns are sized by their words ({@link tableColumns}), as wide as
 * the note's words, with no frame: a line under each row, the rows running a little past the words (to the screen's
 * edges on a tablet held upright, `tablePast`). No word is ever broken mid-word: a table whose words need more scrolls
 * sideways and says so, with a fade at the right edge and "Swipe for more ›" until its last column is in view. Where Rx marked the whole table, or a whole row, it gets Rx's ring (boards RxBlockTablePhone,
 * RxBlockRowTablet): round the table and its title line; round a row on the row's own lines. Nothing inside it changes.
 */
export function TableView({ block, pageRef, room }: { block: TableBlock; pageRef: string | null; room?: number }) {
  const t = useReaderTheme();
  const layout = useReaderLayout();
  // `room`: the width the table has outside the reader (a pane, a sheet): it fits there or scrolls sideways.
  const { layoutClass } = layout;
  const contentWidth = room ?? layout.contentWidth;
  const past = room === undefined ? layout.tablePast : 0;
  // The rows reach the screen's edges: a phone, and a tablet held upright with no margin beside the note.
  const edge = past > READER_TABLE.past || layoutClass === 'phone';
  const scale = useNoteScale();
  const grow = useGrown();
  const n = block.columns.length;
  // In the note on tablet and web the cells read at the body size (board ReaderSide); a pane or a phone keeps the label's.
  const words = room === undefined && layoutClass !== 'phone' ? type.body : type.label;
  const size = (w: number) => tableColumns(block.columns, block.rows.map((r) => r.cells), w, words.size, type.caption.size, scale, Platform.OS === 'web');
  const natural = size(contentWidth).natural;
  const asRows = tableAsRows({ rowHeaders: block.rowHeaders, columns: n, natural, contentWidth, phone: layoutClass === 'phone', rowsFrom: READER_TABLE.rowsFrom });
  const rowNames = block.rowHeaders === true;
  const widths = size(contentWidth).widths;
  const width = widths.reduce((a, b) => a + b, 0);
  const runsOn = width > contentWidth + 1;
  const [atEnd, setAtEnd] = useState(false);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    setAtEnd(contentOffset.x + layoutMeasurement.width >= contentSize.width - 4);
  };
  const line = { borderBottomColor: t.track };
  const text = [{ fontFamily: font.ui, fontSize: words.size, lineHeight: words.line, color: t.ink }, WHOLE_WORDS];
  const { table: whole, rows: rowRings } = tableRings(useRings(block.id), useRowRings(block.id), block.rows.map((r) => r.id));
  const rows = useRowBoxes(block.rows, rowRings.size > 0);
  // Drawn before the rows, so a row's waiting number stands whole on the lit ring's line.
  const tableRing = whole.length > 0 ? <RxRing marks={whole} shape={ringOfTable(!!block.caption, past, edge)} /> : null;
  // Her ink in the note (R1-166, pen on): as rows the table is bound to the column, so its ink layer lies over it
  // (no own width); as a grid it lies over the scroll content, moves with the columns and has the grid's own width.
  const inNote = PEN_ON && room === undefined;
  const caption = block.caption ? <Text style={grow([layoutClass === 'phone' ? styles.captionPhone : styles.caption, { color: t.ink }])}>{block.caption}<PageRef label={pageRef} /></Text> : null;
  if (asRows)
    return (
      <View style={styles.wrap}>
        {caption}
        {tableRing}
        <TableRows block={block} rings={rowRings} past={past} />
        {inNote ? <InkLayer block={block.id} space="px" /> : null}
      </View>
    );
  const nameLine = words.line * scale;
  return (
    <View style={styles.wrap}>
      <View style={styles.wrap}>
        {caption}
        {tableRing}
        <View style={{ marginHorizontal: -past }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={runsOn}
            onScroll={runsOn ? onScroll : undefined}
            scrollEventThrottle={64}
            accessibilityHint={runsOn ? 'Scroll sideways for more columns' : undefined}
            style={{ backgroundColor: t.surface }}
          >
            <View>
              <View style={[styles.row, line, { paddingHorizontal: past }]} onLayout={(e) => rows.onRow(null, e.nativeEvent.layout.height)}>
                {block.columns.map((c, i) => (
                  <Text key={i} style={grow([styles.cell, { width: widths[i] }, styles.head, WHOLE_WORDS, { color: t.muted }])}>{c}</Text>
                ))}
              </View>
              {block.rows.map((r) => (
                <View key={r.id} style={[styles.row, line, { paddingHorizontal: past }]} onLayout={(e) => rows.onRow(r.id, e.nativeEvent.layout.height)}>
                  {r.cells.map((c, i) => (
                    <View key={i} style={[styles.cell, { width: widths[i] }]}>
                      <Rich spans={c} spanStyle={WHOLE_WORDS} anchor={{ block: block.id, part: r.id, cell: i }} style={i === 0 && rowNames ? [text, styles.rowName] : text} />
                    </View>
                  ))}
                </View>
              ))}
              {/* Over the columns alone, so ink on them stays put however far the rows run past the words. */}
              {inNote ? <View pointerEvents="none" style={[styles.ink, { left: past, right: past }]}><InkLayer block={block.id} space="px" own /></View> : null}
            </View>
          </ScrollView>
          {runsOn && !atEnd ? (
            <View pointerEvents="none" style={styles.fade}>
              {FADE.map((o) => <View key={o} style={[styles.fadeStep, { backgroundColor: t.surface, opacity: o }]} />)}
            </View>
          ) : null}
          {[...rowRings].map(([id, marks]) => {
            const box = rows.boxOf(id);
            return box ? <RxRing key={id} marks={marks} shape={ringOfRow({ ...box, runsOn, edge, pad: styles.cell.paddingVertical, nameLine })} /> : null;
          })}
        </View>
      </View>
      {runsOn && !atEnd ? <Text style={[styles.more, { color: t.muted }]} aria-hidden>Swipe for more ›</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  caption: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line },
  captionPhone: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line },
  rowName: { fontFamily: font.uiSemibold },
  row: { flexDirection: 'row', borderBottomWidth: 1 },
  cell: { paddingVertical: 11, paddingRight: 22 },
  head: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  ink: { position: 'absolute', top: 0, bottom: 0 },
  fade: { position: 'absolute', top: 0, bottom: 1, right: 0, flexDirection: 'row' },
  fadeStep: { width: 8 },
  more: { alignSelf: 'flex-end', fontFamily: font.uiMedium, fontSize: type.caption.size, lineHeight: type.caption.line },
});
