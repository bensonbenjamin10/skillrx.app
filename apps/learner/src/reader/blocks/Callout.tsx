import type { Block } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { StyleSheet, Text, View } from 'react-native';
import { useReaderTheme } from '../theme';
import { PageRef } from './PageRef';
import { Rich } from './Rich';

type CalloutBlock = Extract<Block, { type: 'pearl' | 'trap' | 'india' | 'mnemonic' }>;

/**
 * The note's set-apart blocks (boards "Taster", "Reader, tablet"): a pearl on a teal rule, "Where people go wrong" on
 * amber (amber means traps and misses only), "India vs the textbook" on indigo with its sources, and a mnemonic.
 */
export function Callout({ block, pageRef }: { block: CalloutBlock; pageRef: string | null }) {
  const t = useReaderTheme();
  const text = { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: t.ink };
  switch (block.type) {
    case 'pearl':
      return (
        <View style={[styles.rule, { borderLeftColor: t.teal }]}>
          <Text style={[styles.label, { color: t.tealText }]}>Pearl<PageRef label={pageRef} /></Text>
          <Rich spans={block.content} style={text} anchor={{ block: block.id }} />
        </View>
      );
    case 'trap':
      return (
        <View style={[styles.box, styles.rule, { backgroundColor: t.amberTint, borderLeftColor: t.amber }]}>
          <Text style={[styles.label, { color: t.amberText }]}>{block.title ?? 'Where people go wrong'}<PageRef label={pageRef} /></Text>
          <Rich spans={block.content} style={text} anchor={{ block: block.id }} />
        </View>
      );
    case 'india':
      return (
        <View style={[styles.box, { backgroundColor: t.indiaTint }]}>
          <Text style={[styles.label, { color: t.india }]}>India vs the textbook<PageRef label={pageRef} /></Text>
          <Rich spans={block.content} anchor={{ block: block.id }} style={[text, { fontSize: type.label.size, lineHeight: type.label.line, color: t.body }]}>
            <PageRef label={block.sources.join(' · ')} />
          </Rich>
        </View>
      );
    case 'mnemonic':
      return (
        <View style={[styles.rule, { borderLeftColor: t.teal }]}>
          <Text style={[styles.label, { color: t.tealText }]}>Mnemonic<PageRef label={pageRef} /></Text>
          <Text style={[styles.mnemonic, { color: t.ink }]}>{block.mnemonic}</Text>
          <Rich spans={block.expansion} style={text} anchor={{ block: block.id }} />
        </View>
      );
  }
}

const styles = StyleSheet.create({
  rule: { borderLeftWidth: 3, paddingVertical: 2, paddingLeft: 12, gap: 3 },
  box: { borderRadius: radius.md, paddingVertical: 11, paddingHorizontal: 14, gap: 3 },
  label: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  mnemonic: { fontFamily: font.headingBold, fontSize: type.title.size, lineHeight: type.title.line, letterSpacing: 1 },
});
