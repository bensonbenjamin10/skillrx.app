import { color } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BackButton } from './BackButton';

export interface SideBySideProps {
  /** The narrow pane, at the left (a list) or the right (what checks the page), each scrolling by itself. */
  side: ReactNode;
  sideWidth: number;
  sideAt: 'left' | 'right';
  sideLabel: string;
  /** Held at the side pane's foot. */
  sideFoot?: ReactNode;
  /** The reading page: cream, one centred column. */
  column: { width: number; top: number; foot: number; gap: number };
  children: ReactNode;
  overlay?: ReactNode;
  /** Back, at the page's top left, where the side pane does not carry its own. */
  onBack?: () => void;
  /** What the page shows: another one starts at its top. */
  pageKey?: string;
}

/**
 * A reading page with a pane beside it, the window's full height (boards UpdatesWeb, Approve). Only where the layout
 * seam says there is room for both.
 */
export function SideBySide({ side, sideWidth, sideAt, sideLabel, sideFoot, column, children, overlay, onBack, pageKey }: SideBySideProps) {
  const left = sideAt === 'left';
  const pane = (
    <View key="side" role={Platform.OS === 'web' ? 'complementary' : undefined} aria-label={sideLabel} style={[{ width: sideWidth }, left ? styles.left : styles.right]}>
      <ScrollView style={styles.fill}>{side}</ScrollView>
      {sideFoot ? <View style={styles.foot}>{sideFoot}</View> : null}
    </View>
  );
  const page = (
    <View key="page" role={Platform.OS === 'web' ? 'main' : undefined} style={styles.page}>
      <ScrollView key={pageKey} style={styles.fill} contentContainerStyle={{ paddingTop: column.top, paddingBottom: column.foot }}>
        <View style={[styles.column, { width: column.width, gap: column.gap }]}>{children}</View>
      </ScrollView>
      {onBack ? (
        <View style={styles.back}>
          <BackButton onPress={onBack} />
        </View>
      ) : null}
      {overlay ? <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>{overlay}</View> : null}
    </View>
  );
  return (
    <SafeAreaView style={[styles.fill, { backgroundColor: left ? color.frame : color.surface }]} edges={['top', 'left', 'right']}>
      <View style={styles.row}>{left ? [pane, page] : [page, pane]}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  row: { flex: 1, flexDirection: 'row' },
  left: { backgroundColor: color.frame, borderRightWidth: 1, borderRightColor: color.line },
  right: { backgroundColor: color.surface, borderLeftWidth: 1, borderLeftColor: color.line },
  page: { flex: 1, minWidth: 0, backgroundColor: color.page },
  back: { position: 'absolute', top: 12, left: 16 },
  column: { alignSelf: 'center' },
  foot: { borderTopWidth: 1, borderTopColor: color.line, paddingHorizontal: 36, paddingTop: 16, paddingBottom: 24 },
});
