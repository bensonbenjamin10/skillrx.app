import type { UpdateBlock } from '@skillrx/contracts';
import { font, readerTheme, type, updateType } from '@skillrx/tokens';
import { Platform, StyleSheet, Text, View } from 'react-native';

const t = readerTheme.paper;
const WEB = Platform.OS === 'web';
const role = (r: 'table' | 'row' | 'columnheader' | 'rowheader' | 'cell') => (WEB ? { role: r } : null);

/** What is new beside what was done before, the new column tinted (board ArticlePhone). The apps read a row as one line. */
export function CompareTable({ block, wide }: { block: Extract<UpdateBlock, { type: 'table' }>; wide: boolean }) {
  const { columns, rows, fresh } = block;
  const label = [styles.label, wide && styles.labelWide];
  return (
    <View {...role('table')} style={styles.card}>
      <View {...role('row')} style={styles.row}>
        <View {...role('cell')} style={label} />
        {columns.map((c, i) => (
          <View key={i} {...role('columnheader')} style={[styles.cell, i === 1 && styles.last, i === fresh && styles.fresh]}>
            <Text style={styles.head}>{c}</Text>
          </View>
        ))}
      </View>
      {rows.map((r, n) => (
        <View key={n} {...role('row')} {...(WEB ? null : { accessible: true, accessibilityLabel: `${r.label}. ${columns[0]}: ${r.cells[0]}. ${columns[1]}: ${r.cells[1]}.` })} style={[styles.row, styles.under]}>
          <View {...role('rowheader')} style={label}>
            <Text style={styles.name}>{r.label}</Text>
          </View>
          {r.cells.map((c, i) => (
            <View key={i} {...role('cell')} style={[styles.cell, i === 1 && styles.last, i === fresh && styles.fresh]}>
              <Text style={[styles.text, i === fresh && styles.new]}>{c}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const size = { fontSize: updateType.meta.size, lineHeight: updateType.meta.line };
const styles = StyleSheet.create({
  card: { backgroundColor: t.surface, borderColor: t.border, borderWidth: 1, borderRadius: 16, overflow: 'hidden' },
  row: { flexDirection: 'row' },
  under: { borderTopWidth: 1, borderTopColor: t.border },
  // Room for "Vasopressor" on one line on a phone.
  label: { width: '31%', paddingVertical: 10, paddingLeft: 14, paddingRight: 4 },
  labelWide: { width: '27%', paddingRight: 8 },
  cell: { flex: 1, minWidth: 0, paddingVertical: 10, paddingHorizontal: 8 },
  last: { paddingRight: 14 },
  fresh: { backgroundColor: t.tealTint },
  head: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, color: t.secondary },
  name: { fontFamily: font.uiSemibold, ...size, color: t.ink },
  text: { fontFamily: font.ui, ...size, color: t.secondary },
  new: { color: t.ink },
});
