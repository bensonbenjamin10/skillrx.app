import type { Block } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { READER_TABLE, useFontScale, useReaderLayout } from '@skillrx/ui';
import { useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View, type NativeScrollEvent, type NativeSyntheticEvent, type TextStyle } from 'react-native';
import { RxCaptionMarks } from '../rx/RxCaptionMarks';
import { useLitRows } from '../rx/select';
import { useReaderTheme } from '../theme';
import { PageRef } from './PageRef';
import { Rich } from './Rich';
import { TableCards } from './TableCards';
import { tableAsCards, tableColumns } from './tableColumns';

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
 * says so: a fade at the right edge and "Swipe for more ›" until its last column is in view.
 */
export function TableView({ block, pageRef }: { block: TableBlock; pageRef: string | null }) {
  const t = useReaderTheme();
  const { contentWidth, wideWidth, layoutClass } = useReaderLayout();
  const scale = useFontScale();
  const n = block.columns.length;
  const size = (w: number) => tableColumns(block.columns, block.rows.map((r) => r.cells), w, type.label.size, type.caption.size, scale, Platform.OS === 'web');
  const natural = size(contentWidth).natural;
  const cards = tableAsCards({ rowHeaders: block.rowHeaders, columns: n, natural, contentWidth, phone: layoutClass === 'phone', cardsFrom: READER_TABLE.cardsFrom });
  const rowNames = block.rowHeaders === true;
  // As wide as the table needs, between the column's measure and the widest the seam allows.
  const view = Math.min(wideWidth, Math.max(contentWidth, natural));
  const { widths } = size(view);
  const width = widths.reduce((a, b) => a + b, 0);
  const runsOn = width > view + 1;
  const [atEnd, setAtEnd] = useState(false);
  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
    setAtEnd(contentOffset.x + layoutMeasurement.width >= contentSize.width - 4);
  };
  const cell = [styles.cell, { borderColor: t.border }];
  const text = [{ fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line, color: t.ink }, WHOLE_WORDS];
  // A row, or the whole table, that Rx's lit mark holds wears its tint (no line under the words: `PartMark.plain`).
  const lit = useLitRows(block.id);
  const caption = block.caption ? <Text style={[styles.caption, { color: t.muted }]}><RxCaptionMarks block={block} />{block.caption}<PageRef label={pageRef} /></Text> : null;
  if (cards)
    return (
      <View style={styles.wrap}>
        {caption}
        <TableCards block={block} lit={lit} />
      </View>
    );
  return (
    <View style={[styles.wrap, { width: view, marginLeft: -(view - contentWidth) / 2 }]}>
      {caption}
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
                <Text key={i} style={[cell, { width: widths[i] }, styles.head, WHOLE_WORDS, { color: t.ink }, i === n - 1 && styles.last]}>{c}</Text>
              ))}
            </View>
            {block.rows.map((r, j) => (
              <View key={r.id} style={styles.row}>
                {r.cells.map((c, i) => (
                  <View key={i} style={[cell, { width: widths[i] }, i === r.cells.length - 1 && styles.last, j === block.rows.length - 1 && styles.bottom, (lit.all || lit.rows.has(r.id)) && { backgroundColor: t.tealTint }]}>
                    <Rich spans={c} spanStyle={WHOLE_WORDS} anchor={{ block: block.id, part: r.id, cell: i }} style={i === 0 && rowNames ? [text, styles.rowName] : text} />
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
