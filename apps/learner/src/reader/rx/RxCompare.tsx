import type { RxPart } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { Platform, StyleSheet, Text, View, type TextStyle } from 'react-native';
import { useReaderTheme } from '../theme';
import { RxNumber } from './RxNumber';

const WEB = Platform.OS === 'web';
/** Lines break between words and are never hyphenated, as in the note's tables; only a word longer than its whole cell is cut. */
const HYPHENS = WEB ? ({ hyphens: 'manual', overflowWrap: 'break-word', wordBreak: 'normal' } as unknown as TextStyle) : null;

/**
 * A comparison Rx built from the note (board Rx2AnswerPhone): two column heads, rows of a label and two cells; a cell
 * can carry the number of the line it came from. A quarter for the labels, the rest shared equally. Read row by row.
 */
export function RxCompare({ part, numbers, onNumber }: { part: Extract<RxPart, { type: 'compare' }>; numbers: boolean; onNumber?: (n: number) => (() => void) | undefined }) {
  const t = useReaderTheme();
  const edge = { borderColor: t.border };
  return (
    <View role={WEB ? 'table' : undefined} style={[styles.card, edge, { backgroundColor: t.surface }]}>
      <View role={WEB ? 'row' : undefined} style={[styles.row, { backgroundColor: t.panel }]}>
        <View style={styles.label} />
        {part.columns.map((c, i) => (
          <Text key={i} role={WEB ? 'columnheader' : undefined} style={[styles.cell, styles.head, HYPHENS, { color: t.ink }]}>{c}</Text>
        ))}
      </View>
      {part.rows.map((r, j) => (
        <View
          key={j}
          role={WEB ? 'row' : undefined}
          accessible={!WEB}
          accessibilityLabel={WEB ? undefined : `${r.label}. ${r.cells.map((c, i) => `${part.columns[i]}: ${c.text}`).join('. ')}`}
          style={[styles.row, styles.line, edge]}
        >
          <Text role={WEB ? 'rowheader' : undefined} style={[styles.label, styles.name, HYPHENS, { color: t.muted }]}>{r.label}</Text>
          {r.cells.map((c, i) => (
            <Text key={i} role={WEB ? 'cell' : undefined} style={[styles.cell, styles.text, HYPHENS, { color: t.ink }]}>
              {numbers && c.mark ? <RxNumber n={c.mark} onPress={onNumber?.(c.mark)} /> : null}
              {numbers && c.mark ? ' ' : null}
              {c.text}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: radius.lg, overflow: 'hidden' },
  row: { flexDirection: 'row' },
  line: { borderTopWidth: 1 },
  label: { flex: 2, minWidth: 0, paddingVertical: 7, paddingHorizontal: 10 },
  name: { fontFamily: font.ui, fontSize: type.small.size, lineHeight: 17 },
  cell: { flex: 3, minWidth: 0, paddingVertical: 7, paddingHorizontal: 10 },
  head: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: 17 },
  text: { minWidth: 0, fontFamily: font.ui, fontSize: type.caption.size, lineHeight: 18 },
});
