import type { Block } from '@skillrx/contracts';
import { font, radius, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text, View } from 'react-native';
import { useGrown } from '../textSize';
import { useReaderTheme } from '../theme';
import { BoxLabel } from './BoxLabel';
import { PageRef } from './PageRef';
import { Rich } from './Rich';

type CalloutBlock = Extract<Block, { type: 'pearl' | 'trap' | 'india' | 'mnemonic' }>;

/**
 * The note's set-apart blocks: a pearl between two rules, "Where people go wrong" on amber
 * (amber means traps and misses only), "India vs the textbook" on indigo with its sources, and a mnemonic, which
 * is words under its label (boards ReaderPhone, ReaderUpright). `inMargin`: a mnemonic beside the text (board ReaderSide),
 * a size down.
 */
export function Callout({ block, pageRef, inMargin = false }: { block: CalloutBlock; pageRef: string | null; inMargin?: boolean }) {
  const t = useReaderTheme();
  const grow = useGrown();
  const size = useReaderLayout().layoutClass === 'phone' ? type.aside : type.asideWide;
  const aside = { fontFamily: font.ui, fontSize: size.size, lineHeight: size.line, color: t.ink };
  const text = { fontFamily: font.ui, fontSize: type.body.size, lineHeight: type.body.line, color: t.ink };
  switch (block.type) {
    case 'pearl':
      return (
        <View style={[styles.pearl, { borderColor: t.track }]}>
          <BoxLabel style={[styles.label, { color: t.tealText }]}>Pearl<PageRef label={pageRef} /></BoxLabel>
          <Rich spans={block.content} style={aside} anchor={{ block: block.id }} />
        </View>
      );
    case 'trap':
      return (
        <View style={[styles.box, styles.trap, { backgroundColor: t.amberTint, borderLeftColor: t.amber }]}>
          <BoxLabel style={[styles.label, { color: t.amberText }]}>{block.title ?? 'Where people go wrong'}<PageRef label={pageRef} /></BoxLabel>
          <Rich spans={block.content} style={text} anchor={{ block: block.id }} />
        </View>
      );
    case 'india':
      return (
        <View style={[styles.box, { backgroundColor: t.indiaTint }]}>
          <BoxLabel style={[styles.label, { color: t.india }]}>India vs the textbook<PageRef label={pageRef} /></BoxLabel>
          <Rich spans={block.content} anchor={{ block: block.id }} style={[text, { fontSize: type.label.size, lineHeight: type.label.line, color: t.body }]}>
            <PageRef label={block.sources.join(' · ')} />
          </Rich>
        </View>
      );
    case 'mnemonic':
      return (
        <View style={inMargin ? null : styles.mnemonicBox}>
          <BoxLabel style={[styles.label, { color: t.tealText }]}>Mnemonic<PageRef label={pageRef} /></BoxLabel>
          <Text style={grow([inMargin ? styles.beside : styles.mnemonic, { color: t.ink }])}>{block.mnemonic}</Text>
          <Rich spans={block.expansion} style={inMargin ? text : aside} anchor={{ block: block.id }} />
        </View>
      );
  }
}

const styles = StyleSheet.create({
  pearl: { borderTopWidth: 1, borderBottomWidth: 1, paddingTop: 12, paddingBottom: 14, gap: 2 },
  mnemonicBox: { gap: 2 },
  trap: { borderLeftWidth: 3, paddingLeft: 11 },
  box: { borderRadius: radius.md, paddingVertical: 11, paddingHorizontal: 14, gap: 3 },
  label: { fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line },
  beside: { fontFamily: font.uiSemibold, fontSize: type.body.size, lineHeight: type.body.line },
  mnemonic: { fontFamily: font.headingBold, fontSize: type.title.size, lineHeight: type.title.line, letterSpacing: 1 },
});
