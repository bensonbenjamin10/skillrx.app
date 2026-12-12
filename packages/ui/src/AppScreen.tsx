import { color } from '@skillrx/tokens';
import { useEffect, useState, type ReactNode } from 'react';
import { Keyboard, Platform, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppNav } from './layout';
import { useAppLayout } from './useLayout';

export interface AppScreenProps {
  children: ReactNode;
  /** The app's navigation in the shape this window takes: a tab bar (phone), the floating island (tablet) or a sidebar (web). */
  nav: (kind: AppNav) => ReactNode;
  /** Pull to refresh, where the platform has it. */
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Drawn over the main column's scrolling area, above the tab bar (a `Toast`); it takes no touches outside itself. */
  overlay?: ReactNode;
}

/** Whether the on-screen keyboard is up (phone and tablet apps; never on the web, where the browser handles it). */
function useKeyboardUp(): boolean {
  const [up, setUp] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const shown = Keyboard.addListener('keyboardDidShow', () => setUp(true));
    const hidden = Keyboard.addListener('keyboardDidHide', () => setUp(false));
    return () => {
      shown.remove();
      hidden.remove();
    };
  }, []);
  return up;
}

/**
 * The signed-in app's screens (Today, Path, Library): safe area, navigation, gutters and the main column's width are
 * inherited from the layout seam, never re-decided by a screen. On a tablet the floating island sits in its own strip
 * below the page (ADR-0013), so nothing scrolls under it; it steps aside while the keyboard is up.
 */
export function AppScreen({ children, nav, refreshing, onRefresh, overlay }: AppScreenProps) {
  const l = useAppLayout();
  const keyboard = useKeyboardUp();
  // Top-aligned at every size (round 2, A38): a centred column jumps whenever its content changes height.
  const scroller = (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={[styles.scroll, { paddingHorizontal: l.gutter, paddingTop: l.layoutClass === 'phone' ? 12 : 40 }]}
      refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={color.teal} /> : undefined}
    >
      {/* Centred between the gutters: upright, the column is narrower than the window (ADR-0013), under its island. */}
      <View style={{ width: l.contentWidth, alignSelf: 'center' }}>{children}</View>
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
    <SafeAreaView style={styles.root} edges={l.nav === 'sidebar' ? ['top', 'bottom', 'left', 'right'] : ['top', 'left', 'right']}>
      {l.nav === 'bar' ? (
        <>
          {main}
          <SafeAreaView edges={['bottom']} style={styles.bar}>{nav('bar')}</SafeAreaView>
        </>
      ) : l.nav === 'island' ? (
        <>
          {main}
          {keyboard ? null : nav('island')}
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
