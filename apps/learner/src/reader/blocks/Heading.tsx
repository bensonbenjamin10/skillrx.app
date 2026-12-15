import type { Block } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { StyleSheet, Text } from 'react-native';
import { useInkTarget } from '../ink/focus';
import { useReaderTheme } from '../theme';
import { Anchored } from '../rx/Anchored';
import { PageRef } from './PageRef';

type HeadingBlock = Extract<Block, { type: 'heading' }>;

/**
 * A section heading: level 1 is a section title at every size ("Workup, step by step", board "Reader, tablet"; round 2,
 * A20: the phone no longer has its own numbered label, numbers live in the section list only); level 2 a sub-heading.
 */
export function Heading({ block, pageRef }: { block: HeadingBlock; pageRef: string | null }) {
  const t = useReaderTheme();
  // Where focus goes after Delete or Keep it on her ink in the section (R1-166, pen on; nothing with it off).
  const { style: noRing, ...target } = useInkTarget(block.id);
  if (block.level === 2) return <Text accessibilityRole="header" style={[styles.sub, { color: t.ink }]}><Anchored anchor={{ block: block.id }} text={block.text} /><PageRef label={pageRef} /></Text>;
  return <Text {...target} accessibilityRole="header" style={[styles.title, { color: t.ink }, noRing]}><Anchored anchor={{ block: block.id }} text={block.text} /><PageRef label={pageRef} /></Text>;
}

const styles = StyleSheet.create({
  title: { marginTop: 12, fontFamily: font.heading, fontSize: type.title.size, lineHeight: type.title.line, letterSpacing: -0.3 },
  sub: { marginTop: 6, fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line },
});
