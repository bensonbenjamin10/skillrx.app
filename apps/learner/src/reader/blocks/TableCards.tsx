import type { Block } from '@skillrx/contracts';
import { font, radius, space, type } from '@skillrx/tokens';
import { Platform, StyleSheet, Text, View } from 'react-native';
import type { RingMark } from '../rx/noteMarks';
import { ringOfCard } from '../rx/ring';
import { RxRing } from '../rx/RxRing';
import { useGrown, useNoteScale } from '../textSize';
import { useReaderTheme } from '../theme';
import { useBoxPad } from './useBoxPad';
import { Rich } from './Rich';
import { tableRowLabel } from './tableLabel';

type TableBlock = Extract<Block, { type: 'table' }>;

/** Drawn, but not read: each card is read whole from {@link tableRowLabel}. */
const UNREAD = { 'aria-hidden': true, accessibilityElementsHidden: true, importantForAccessibility: 'no-hide-descendants' } as const;

/** Read whole by a screen reader, but never a keyboard tab stop on the web: a card is not a control. */
const WEB_TAB_STOP = Platform.OS === 'web' ? false : undefined;

/**
 * A table whose first column names its rows (`rowHeaders`), too wide for a phone (round 2 A15, round 4 R4-01): one card per row, its name as the card's
 * heading and every other column as a "column name: value" line under it, so nothing scrolls sideways and no word is
 * broken. A screen reader hears each card once, whole, in the same order as the drawn table. `rings`: the rows Rx
 * marked whole; each such card gets Rx's ring, in the gap between cards, with its number beside the row's name
 * (board RxBlockRowPhone).
 */
export function TableCards({ block, rings }: { block: TableBlock; rings: ReadonlyMap<string, readonly RingMark[]> }) {
  const t = useReaderTheme();
  const grow = useGrown();
  const ring = ringOfCard(styles.card.paddingVertical, type.body.line * useNoteScale());
  const [, ...heads] = block.columns;
  const pad = useBoxPad(styles.card.borderWidth);
  return (
    <View style={styles.list}>
      {block.rows.map((r) => {
        const [name, ...cells] = r.cells;
        const label = tableRowLabel(block.columns, r.cells);
        return (
          <View key={r.id} accessible accessibilityLabel={label} focusable={WEB_TAB_STOP} style={[styles.card, pad === undefined ? null : { paddingHorizontal: pad }, { borderColor: t.border, backgroundColor: t.surface }]}>
            <View style={styles.body} {...UNREAD}>
              <Rich spans={name ?? []} anchor={{ block: block.id, part: r.id, cell: 0 }} style={[styles.name, { color: t.ink }]} />
              {cells.map((c, i) => (
                <View key={i} style={styles.line}>
                  <Text style={grow([styles.head, { color: t.muted }])}>{heads[i] ?? ''}</Text>
                  <Rich spans={c} anchor={{ block: block.id, part: r.id, cell: i + 1 }} style={[styles.value, { color: t.ink }]} />
                </View>
              ))}
            </View>
            {Platform.OS === 'web' ? <Text style={styles.spoken}>{label}</Text> : null}
            {rings.has(r.id) ? <RxRing marks={rings.get(r.id)!} shape={ring} /> : null}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: space.sm },
  card: { borderWidth: 1, borderRadius: radius.md, paddingVertical: space.md, paddingHorizontal: 14 },
  body: { gap: space.sm },
  name: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line },
  line: { gap: 1 },
  head: { fontFamily: font.uiMedium, fontSize: type.caption.size, lineHeight: type.caption.line },
  value: { fontFamily: font.ui, fontSize: type.label.size, lineHeight: type.label.line },
  /** The web's spoken card (a div's label alone is not read there): in the reading order, drawn as nothing. */
  spoken: { position: 'absolute', width: 1, height: 1, overflow: 'hidden', color: 'transparent' },
});
