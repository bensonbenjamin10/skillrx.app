import type { Block, BlockMark } from '@skillrx/contracts';
import { font, radius, type as typeScale } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { useGrown } from '../textSize';
import { useReaderTheme } from '../theme';
import { BoxLabel } from './BoxLabel';
import { PageRef } from './PageRef';
import { Rich } from './Rich';
import { useBoxPad } from './useBoxPad';

type ListLike = Extract<Block, { type: 'list' | 'summary' }>;

/**
 * A bulleted or numbered list in the note face; a summary is the same list on a quiet card under its label. On a phone
 * the summary's card runs from margin to margin with its words on the note's line, and `mark` is its margin mark, drawn
 * in the label line (board ReaderLayout, rules 1 and 2).
 */
export function ListView({ block, pageRef, mark }: { block: ListLike; pageRef: string | null; mark?: BlockMark['mark'] }) {
  const t = useReaderTheme();
  const grow = useGrown();
  const pad = useBoxPad(styles.card.borderWidth);
  const { layoutClass } = useReaderLayout();
  const summary = block.type === 'summary';
  const items = summary ? block.points : block.items;
  const numbered = block.type === 'list' && block.style === 'number';
  const size = summary ? typeScale.body : layoutClass === 'phone' ? typeScale.read : typeScale.readWide;
  const text = { fontFamily: summary ? font.ui : font.note, fontSize: size.size, lineHeight: size.line, color: t.body };
  return (
    <View style={[styles.list, summary && [styles.card, pad === undefined ? null : { paddingHorizontal: pad }, { backgroundColor: t.surface, borderColor: t.border }]]}>
      {summary ? <BoxLabel mark={mark} style={[styles.label, { color: t.muted }]}>Summary<PageRef label={pageRef} /></BoxLabel> : null}
      {items.map((item, i) => (
        <View key={item.id} style={styles.item}>
          <Text style={grow([text, styles.marker, { color: t.muted }])}>{numbered ? `${i + 1}.` : '•'}</Text>
          <Rich serif={!summary} spans={item.text} anchor={{ block: block.id, part: item.id }} style={[text, styles.flex]}>
            {!summary && i === items.length - 1 ? <PageRef label={pageRef} /> : null}
          </Rich>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  list: { gap: 6 },
  card: { borderWidth: 1, borderRadius: radius.md, padding: 14 },
  label: { fontFamily: font.uiSemibold, fontSize: typeScale.small.size, lineHeight: typeScale.small.line, marginBottom: 2 },
  item: { flexDirection: 'row', gap: 8 },
  marker: { minWidth: 18 },
  flex: { flex: 1 },
});
