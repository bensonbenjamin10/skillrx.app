import type { Block } from '@skillrx/contracts';
import { font, radius } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { PageRef } from './PageRef';
import { Rich } from './Rich';

type TableBlock = Extract<Block, { type: 'table' }>;
/** Below this a column scrolls sideways rather than squeezing its words. */
const MIN_COLUMN = 120;

/** A table on a white card (board "Taster"): column names, then one rich cell per column. Wide tables scroll sideways. */
export function TableView({ block, pageRef }: { block: TableBlock; pageRef: string | null }) {
  const t = useReaderTheme();
  const { contentWidth } = useReaderLayout();
  const width = Math.max(contentWidth, block.columns.length * MIN_COLUMN);
  const cell = [styles.cell, { borderColor: t.border }];
  const text = { fontFamily: font.ui, fontSize: 14, lineHeight: 19, color: t.ink };
  return (
    <View style={styles.wrap}>
      {block.caption ? <Text style={[styles.caption, { color: t.muted }]}>{block.caption}<PageRef label={pageRef} /></Text> : null}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={[styles.card, { borderColor: t.border, backgroundColor: t.surface }]}>
        <View style={{ width }}>
          <View style={styles.row}>
            {block.columns.map((c, i) => (
              <Text key={i} style={[cell, styles.head, { color: t.ink }, i === block.columns.length - 1 && styles.last]}>{c}</Text>
            ))}
          </View>
          {block.rows.map((r, j) => (
            <View key={j} style={styles.row}>
              {r.map((c, i) => (
                <View key={i} style={[cell, i === r.length - 1 && styles.last, j === block.rows.length - 1 && styles.bottom]}>
                  <Rich spans={c} style={text} />
                </View>
              ))}
            </View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { gap: 6 },
  caption: { fontFamily: font.uiMedium, fontSize: 13, lineHeight: 18 },
  card: { borderWidth: 1, borderRadius: radius.md },
  row: { flexDirection: 'row' },
  cell: { flex: 1, paddingVertical: 9, paddingHorizontal: 12, borderRightWidth: 1, borderBottomWidth: 1 },
  head: { fontFamily: font.uiSemibold, fontSize: 13, lineHeight: 18 },
  last: { borderRightWidth: 0 },
  bottom: { borderBottomWidth: 0 },
});
