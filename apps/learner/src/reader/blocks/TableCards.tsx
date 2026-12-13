import type { Block } from '@skillrx/contracts';
import { font, radius, space, type } from '@skillrx/tokens';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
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
 * broken. A screen reader hears each card once, whole, in the same order as the drawn table. `lit`: the rows Rx's lit
 * mark holds whole; their cards wear its tint.
 */
export function TableCards({ block, lit }: { block: TableBlock; lit: { all: boolean; rows: ReadonlySet<string> } }) {
  const t = useReaderTheme();
  const [, ...heads] = block.columns;
  return (
    <View style={styles.list}>
      {block.rows.map((r) => {
        const [name, ...cells] = r.cells;
        const label = tableRowLabel(block.columns, r.cells);
        return (
          <View key={r.id} accessible accessibilityLabel={label} focusable={WEB_TAB_STOP} style={[styles.card, { borderColor: t.border, backgroundColor: lit.all || lit.rows.has(r.id) ? t.tealTint : t.surface }]}>
            <View style={styles.body} {...UNREAD}>
              <Rich spans={name ?? []} anchor={{ block: block.id, part: r.id, cell: 0 }} style={[styles.name, { color: t.ink }]} />
              {cells.map((c, i) => (
                <View key={i} style={styles.line}>
                  <Text style={[styles.head, { color: t.muted }]}>{heads[i] ?? ''}</Text>
                  <Rich spans={c} anchor={{ block: block.id, part: r.id, cell: i + 1 }} style={[styles.value, { color: t.ink }]} />
                </View>
              ))}
            </View>
            {Platform.OS === 'web' ? <Text style={styles.spoken}>{label}</Text> : null}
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
