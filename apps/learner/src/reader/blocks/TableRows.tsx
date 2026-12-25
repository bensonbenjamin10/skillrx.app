import type { Block } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { Platform, StyleSheet, Text, View } from 'react-native';
import type { RingMark } from '../rx/noteMarks';
import { ringOfBand } from '../rx/ring';
import { RxRing } from '../rx/RxRing';
import { useGrown } from '../textSize';
import { useReaderTheme } from '../theme';
import { Rich } from './Rich';
import { rowsHeading, tableRowLabel } from './tableLabel';

type TableBlock = Extract<Block, { type: 'table' }>;

/** Drawn, but not read: each row is read whole from {@link tableRowLabel}. */
const UNREAD = { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

/** Read whole by a screen reader, but never a keyboard tab stop on the web: a row is not a control. */
const WEB_TAB_STOP = Platform.OS === 'web' ? false : undefined;

/**
 * A table whose first column names its rows, too wide for a phone (board ReaderPhoneTable; round 4 R4-01): a row per
 * thing between lines, edge to edge, its name first and its other columns under it, so nothing scrolls sideways and no
 * word is broken. One line over them says what they are (`rowsHeading`); where that could be misread, each carries its
 * column's name. A screen reader hears each row once, whole. `past`: how far the rows run past the words on each side
 * (the reader's gutter). `rings`: the rows Rx marked whole, each with Rx's ring and its number on the row's corner.
 */
export function TableRows({ block, rings, past }: { block: TableBlock; rings: ReadonlyMap<string, readonly RingMark[]>; past: number }) {
  const t = useReaderTheme();
  const grow = useGrown();
  const [, ...heads] = block.columns;
  const heading = rowsHeading(block.columns, block.rows.map((r) => r.cells));
  return (
    <View>
      {heading ? <Text style={grow([styles.heading, { color: t.muted }])} {...UNREAD}>{heading}</Text> : null}
      <View style={[styles.rows, { marginHorizontal: -past, backgroundColor: t.surface, borderBottomColor: t.track }]}>
        {block.rows.map((r) => {
          const [name, ...cells] = r.cells;
          const label = tableRowLabel(block.columns, r.cells);
          return (
            <View key={r.id} accessible accessibilityLabel={label} focusable={WEB_TAB_STOP} style={[styles.row, { paddingHorizontal: past, borderTopColor: t.track }]}>
              <View {...UNREAD}>
                <Rich spans={name ?? []} anchor={{ block: block.id, part: r.id, cell: 0 }} style={[styles.name, { color: t.ink }]} />
                {cells.map((c, i) => (
                  <View key={i} style={heading ? styles.line : styles.named}>
                    {heading ? null : <Text style={grow([styles.head, { color: t.muted }])}>{heads[i] ?? ''}</Text>}
                    <Rich spans={c} anchor={{ block: block.id, part: r.id, cell: i + 1 }} style={heading && i > 0 ? [styles.second, { color: t.muted }] : [styles.first, { color: t.body }]} />
                  </View>
                ))}
              </View>
              {Platform.OS === 'web' ? <Text style={styles.spoken}>{label}</Text> : null}
              {rings.has(r.id) ? <RxRing marks={rings.get(r.id)!} shape={ringOfBand} /> : null}
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { marginTop: -6, fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  rows: { marginTop: 4, borderBottomWidth: 1 },
  row: { borderTopWidth: 1, paddingTop: 12, paddingBottom: 13 },
  name: { fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line },
  line: { marginTop: 1 },
  named: { marginTop: 6 },
  head: { fontFamily: font.uiMedium, fontSize: type.caption.size, lineHeight: type.caption.line },
  first: { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line },
  second: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  /** The web's spoken row (a div's label alone is not read there): in the reading order, drawn as nothing. */
  spoken: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', color: 'transparent' },
});
