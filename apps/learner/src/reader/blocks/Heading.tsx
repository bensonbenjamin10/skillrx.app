import type { Block } from '@skillrx/contracts';
import { font, type } from '@skillrx/tokens';
import { useReaderLayout } from '@skillrx/ui';
import { StyleSheet, Text } from 'react-native';
import { useInkTarget } from '../ink/focus';
import { useGrown } from '../textSize';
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
  const grow = useGrown();
  const wide = useReaderLayout().layoutClass !== 'phone';
  // Where focus goes after Delete or Keep it on her ink in the section (R1-166, pen on; nothing with it off).
  const { style: noRing, ...target } = useInkTarget(block.id);
  if (block.level === 2) return <Text accessibilityRole="header" style={grow([styles.sub, { color: t.ink }])}><Anchored anchor={{ block: block.id }} text={block.text} /><PageRef label={pageRef} /></Text>;
  return <Text {...target} accessibilityRole="header" style={[grow([styles.title, wide && styles.wide, { color: t.ink }]), noRing]}><Anchored anchor={{ block: block.id }} text={block.text} /><PageRef label={pageRef} /></Text>;
}

const styles = StyleSheet.create({
  title: { marginTop: 12, fontFamily: font.heading, fontSize: type.noteHeading.size, lineHeight: type.noteHeading.line, letterSpacing: -0.5 },
  wide: { fontSize: type.noteHeadingWide.size, lineHeight: type.noteHeadingWide.line },
  sub: { marginTop: 6, fontFamily: font.uiSemibold, fontSize: type.lead.size, lineHeight: type.lead.line },
});
