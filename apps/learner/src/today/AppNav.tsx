import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { ISLAND, RxMark } from '@skillrx/ui';
import type { AppNav as NavKind } from '@skillrx/ui';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { NavIcon } from './NavIcon';

const ITEMS = [
  { key: 'today', label: 'Today' },
  { key: 'me', label: 'Me' },
] as const;

const web = Platform.OS === 'web';

/**
 * The app's navigation (boards "Today", TodayIsland*, "Today, web"; ADR-0013): a tab bar on phones; on tablets the
 * floating island, a pill only as wide as its tabs, centred in its own strip below the page; on the web from 1200 wide a
 * sidebar with the brand. Path and Library join it when they are built; Live last (D-27). Me holds sign-out for now.
 * On the web it is a navigation landmark of buttons (the current page marked); in the apps a tab list.
 */
export function AppNav({ kind, onMe, meOpen = false }: { kind: NavKind; onMe?: () => void; meOpen?: boolean }) {
  const wide = kind === 'sidebar';
  const island = kind === 'island';
  const { bottom } = useSafeAreaInsets();
  const items = ITEMS.map((it) => {
    // While Me's menu is open, Me is the active tab (round 2, A44).
    const active = it.key === (meOpen ? 'me' : 'today');
    const tint = active ? (kind === 'bar' ? color.teal : color.tealText) : color.muted;
    const bg = active && kind !== 'bar' ? color.tealTint : color.surface;
    const me = it.key === 'me';
    // On the web these are buttons in the navigation landmark: nothing here goes to another address yet. Today is the
    // page you are on; Me opens its menu, so it says so and whether the menu is open (review M5).
    const a11y = web
      ? { ...(it.key === 'today' ? { 'aria-current': 'page' as const } : null), ...(me ? { 'aria-haspopup': 'dialog' as const, 'aria-expanded': meOpen } : null) }
      : null;
    return (
      <Pressable
        key={it.key}
        accessibilityRole={web ? 'button' : 'tab'}
        accessibilityState={web ? { disabled: me && !onMe } : { selected: active, disabled: me && !onMe }}
        {...a11y}
        disabled={me && !onMe}
        accessibilityLabel={me ? 'Me: your account and sign out' : it.label}
        onPress={me ? onMe : undefined}
        style={({ pressed }) => [kind === 'bar' ? styles.tab : wide ? styles.row : styles.islandTab, { backgroundColor: bg }, pressed && styles.pressed]}
      >
        <NavIcon kind={it.key} tint={tint} bg={bg} bold={active} />
        <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={[wide ? styles.rowLabel : styles.label, { color: tint }, active && styles.activeLabel]}>
          {it.label}
        </Text>
      </Pressable>
    );
  });
  const listRole = web ? { role: 'navigation' as const, 'aria-label': 'Main' } : { accessibilityRole: 'tablist' as const };
  if (island)
    return (
      <View style={[styles.strip, { paddingBottom: bottom + ISLAND.stripPad }]}>
        <View {...listRole} style={styles.pill}>
          {items}
        </View>
      </View>
    );
  return (
    <View style={kind === 'bar' ? styles.bar : styles.sidebar} {...listRole}>
      {wide ? (
        <View style={styles.brandWide}>
          <RxMark size={32} />
          <Text style={styles.name}>SkillRx</Text>
        </View>
      ) : null}
      {items}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 6, paddingHorizontal: space.sm, paddingBottom: 4 },
  tab: { width: 68, minHeight: 48, alignItems: 'center', gap: 2 },
  strip: { backgroundColor: color.frame, alignItems: 'center', paddingTop: ISLAND.stripPad },
  pill: {
    flexDirection: 'row',
    gap: ISLAND.gap,
    padding: ISLAND.pillPad,
    backgroundColor: color.surface,
    borderColor: color.control,
    borderWidth: 1,
    borderRadius: radius.pill,
    shadowColor: color.ink,
    shadowOpacity: 0.1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  islandTab: { flexShrink: 1, minWidth: ISLAND.tabMinWidth, minHeight: ISLAND.tabMinHeight, paddingHorizontal: ISLAND.tabPadX, paddingVertical: 4, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', gap: 2 },
  pressed: { opacity: 0.7 },
  sidebar: { flex: 1, gap: space.xs, paddingTop: space.xxl, paddingHorizontal: space.lg },
  brandWide: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: space.sm, paddingBottom: space.xxl },
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: space.md, borderRadius: 10 },
  name: { fontFamily: font.headingBold, fontSize: type.lead.size, color: color.ink },
  label: { fontFamily: font.ui, fontSize: type.small.size },
  rowLabel: { fontFamily: font.ui, fontSize: type.label.size },
  activeLabel: { fontFamily: font.uiSemibold },
});
