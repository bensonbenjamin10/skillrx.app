import type { Block } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text } from 'react-native';
import { useReaderTheme } from '../theme';
import { PageRef } from './PageRef';

type HeadingBlock = Extract<Block, { type: 'heading' }>;

/**
 * A section heading. Level 1 is the quiet small-caps label on phones ("1 · WHAT COUNTS AS FUO", board "Warm-up") and a
 * section title on tablet and web ("Workup, step by step", board "Reader, tablet"); level 2 is a sub-heading. On phones
 * a section is numbered (`number`) unless its text already is.
 */
export function Heading({ block, pageRef, number }: { block: HeadingBlock; pageRef: string | null; number?: number }) {
  const t = useReaderTheme();
  const { layoutClass } = useReaderLayout();
  if (block.level === 2) return <Text accessibilityRole="header" style={[styles.sub, { color: t.ink }]}>{block.text}<PageRef label={pageRef} /></Text>;
  if (layoutClass === 'phone')
    return (
      <Text accessibilityRole="header" style={[styles.label, { color: t.muted }]}>
        {(number && !/^\d/.test(block.text) ? `${number} · ${block.text}` : block.text).toUpperCase()}
        <PageRef label={pageRef} />
      </Text>
    );
  return <Text accessibilityRole="header" style={[styles.title, { color: t.ink }]}>{block.text}<PageRef label={pageRef} /></Text>;
}

const styles = StyleSheet.create({
  label: { marginTop: 10, fontFamily: font.uiSemibold, fontSize: type.caption.size, lineHeight: type.caption.line, letterSpacing: 0.4 },
  title: { marginTop: 12, fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, letterSpacing: -0.3 },
  sub: { marginTop: 6, fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line },
});
