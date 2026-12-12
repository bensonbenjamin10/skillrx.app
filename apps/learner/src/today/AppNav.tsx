import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { ISLAND, RxMark } from '@skillrx/ui';
import type { AppNav as NavKind } from '@skillrx/ui';
import { Link, router } from 'expo-router';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTabLink } from '../nav/useTabLink';
import { NavIcon } from './NavIcon';

const ITEMS = [
  { key: 'today', label: 'Today', href: '/today' },
  { key: 'path', label: 'Path', href: '/path' },
  { key: 'library', label: 'Library', href: '/library' },
  { key: 'me', label: 'Me', href: null },
] as const;

/** The tabs that are pages of their own. */
export type AppTab = 'today' | 'path' | 'library';

const web = Platform.OS === 'web';

/**
 * The app's navigation (boards "Today", TodayIsland*, "Today, web"; ADR-0013): a tab bar on phones; on tablets the
 * floating island, a pill only as wide as its tabs, centred in its own strip below the page; on the web from 1200 wide a
 * sidebar with the brand. Live joins it last (D-27). Me holds sign-out for now.
 * On the web it is a navigation landmark: each page a real link (the current one marked) whose click Back undoes
 * (`useTabLink`); Me a button that opens its menu. In the apps a tab list: a tab replaces the page it leaves, without
 * a slide, so the tabs never pile up behind Back (`app/_layout.tsx`).
 */
export function AppNav({ kind, current, onMe, meOpen = false }: { kind: NavKind; current: AppTab; onMe?: () => void; meOpen?: boolean }) {
  const wide = kind === 'sidebar';
  const island = kind === 'island';
  const { bottom } = useSafeAreaInsets();
  const toTab = useTabLink();
  const items = ITEMS.map((it) => {
    // While Me's menu is open, Me is the active tab (round 2, A44).
    const active = it.key === (meOpen ? 'me' : current);
    const tint = active ? (kind === 'bar' ? color.teal : color.tealText) : color.muted;
    const bg = active && kind !== 'bar' ? color.tealTint : color.surface;
    const shape = StyleSheet.flatten([kind === 'bar' ? styles.tab : wide ? styles.row : styles.islandTab, { backgroundColor: bg }]);
    const look = ({ pressed }: { pressed: boolean }) => [shape, pressed && styles.pressed];
    const inside = (
      <>
        <NavIcon kind={it.key} tint={tint} bg={bg} bold={active} />
        <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={[wide ? styles.rowLabel : styles.label, { color: tint }, active && styles.activeLabel]}>
          {it.label}
        </Text>
      </>
    );
    if (it.href === null)
      // Me opens its menu, so on the web it is a button that says so and whether the menu is open (review M5).
      return (
        <Pressable
          key={it.key}
          accessibilityRole={web ? 'button' : 'tab'}
          accessibilityState={web ? { disabled: !onMe } : { selected: active, disabled: !onMe }}
          {...(web ? { 'aria-haspopup': 'dialog' as const, 'aria-expanded': meOpen } : null)}
          disabled={!onMe}
          accessibilityLabel="Me: your account and sign out"
          onPress={onMe}
          style={look}
        >
          {inside}
        </Pressable>
      );
    const here = it.key === current;
    // On the web a page is a real link (open in a new tab, copy its address), marked when it is the page you are on.
    if (web)
      return (
        <Link key={it.key} href={it.href} onPress={(e) => toTab(it.key, it.href, e)} asChild>
          {/* One plain style object, not a list or a pressed-state function: the link hands it on as it is. */}
          <Pressable accessibilityLabel={it.label} {...(here ? { 'aria-current': 'page' as const } : null)} style={shape}>
            {inside}
          </Pressable>
        </Link>
      );
    return (
      <Pressable key={it.key} accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={it.label} onPress={here ? undefined : () => router.replace(it.href)} style={look}>
        {inside}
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
