import { color } from '@skillrx/tokens';
import type { ReactNode } from 'react';
import { RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppNav } from './layout';
import { useAppLayout } from './useLayout';

export interface AppScreenProps {
  children: ReactNode;
  /** The app's navigation in the shape this window takes: a tab bar (phone), a rail (tablet) or a sidebar (web). */
  nav: (kind: AppNav) => ReactNode;
  /** Pull to refresh, where the platform has it. */
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Drawn over the main column's scrolling area, above the tab bar (a `Toast`); it takes no touches outside itself. */
  overlay?: ReactNode;
}

/**
 * The signed-in app's screens (Today first): safe area, navigation, gutters and the main column's width are inherited
 * from the layout seam, never re-decided by a screen.
 */
export function AppScreen({ children, nav, refreshing, onRefresh, overlay }: AppScreenProps) {
  const l = useAppLayout();
  // A tablet in one column (portrait) has more height than Today fills: the column sits balanced in it, not at the top
  // over an empty lower half. Phones scroll from the top; two columns fill the width instead.
  const balanced = l.layoutClass === 'tablet' && l.columns === 1;
  const scroller = (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.scroll, balanced && styles.middle, { paddingHorizontal: l.gutter, paddingTop: l.layoutClass === 'phone' ? 12 : 36 }]}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={color.teal} /> : undefined}
    >
      <View style={{ width: l.contentWidth }}>{children}</View>
    </ScrollView>
  );
  // Always the same tree, so an overlay coming and going never remounts the content under it.
  const main = (
    <View style={styles.fill}>
      {scroller}
      {overlay ? <View pointerEvents="box-none" style={StyleSheet.absoluteFill}>{overlay}</View> : null}
    </View>
  );
  return (
    <SafeAreaView style={styles.root} edges={l.nav === 'bar' ? ['top', 'left', 'right'] : ['top', 'bottom', 'left', 'right']}>
      {l.nav === 'bar' ? (
        <>
          {main}
          <SafeAreaView edges={['bottom']} style={styles.bar}>{nav('bar')}</SafeAreaView>
        </>
      ) : (
        <View style={styles.row}>
          <View style={[styles.side, { width: l.navWidth }]}>{nav(l.nav)}</View>
          {main}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.frame },
  row: { flex: 1, flexDirection: 'row' },
  fill: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: 32 },
  middle: { justifyContent: 'center' },
  bar: { backgroundColor: color.surface, borderTopWidth: 1, borderTopColor: color.border },
  side: { backgroundColor: color.surface, borderRightWidth: 1, borderRightColor: color.border },
});
