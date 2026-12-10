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
}

/**
 * The signed-in app's screens (Today first): safe area, navigation, gutters and the main column's width are inherited
 * from the layout seam, never re-decided by a screen.
 */
export function AppScreen({ children, nav, refreshing, onRefresh }: AppScreenProps) {
  const l = useAppLayout();
  const main = (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.scroll, { paddingHorizontal: l.gutter, paddingTop: l.layoutClass === 'phone' ? 12 : 36 }]}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={color.teal} /> : undefined}
    >
      <View style={{ width: l.contentWidth }}>{children}</View>
    </ScrollView>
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
  bar: { backgroundColor: color.surface, borderTopWidth: 1, borderTopColor: color.border },
  side: { backgroundColor: color.surface, borderRightWidth: 1, borderRightColor: color.border },
});
