import { READER_PILL, useReaderLayout } from '@skillrx/ui';
import { radius } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { FOOT_CLEAR } from './noteEnd';

/**
 * What the note ends on (boards ReaderPhoneEnd, ReaderPhoneLimit): on a phone a band from edge to edge, down to the foot
 * of the screen; on tablet and web a quiet panel as wide as the column's words and a little more. The room the note
 * keeps under itself for a floating pill is inside it.
 */
export function FootBlock({ tint, label, minHeight, children }: { tint: string; label: string; minHeight?: number; children: ReactNode }) {
  const { layoutClass, gutter, markLane } = useReaderLayout();
  const phone = layoutClass === 'phone';
  return (
    <View accessibilityLabel={label} role="region" style={[styles.block, { backgroundColor: tint, minHeight }, phone ? { marginLeft: -gutter - markLane, marginRight: -gutter, paddingHorizontal: gutter, paddingBottom: FOOT_CLEAR, marginBottom: -READER_PILL.noteEnd } : styles.panel]}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { paddingTop: 16 },
  panel: { marginHorizontal: -20, padding: 20, borderRadius: radius.card },
});
