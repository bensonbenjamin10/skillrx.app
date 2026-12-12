import { color, font, radius, space, touchTarget, type } from '@skillrx/tokens';
import { RxMark } from '@skillrx/ui';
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
 * On the web it is a navigation landmark of links (the current one marked); in the apps a tab list.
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
    return (
      <Pressable
        key={it.key}
        accessibilityRole={web ? 'link' : 'tab'}
        accessibilityState={web ? { disabled: it.key === 'me' && !onMe } : { selected: active, disabled: it.key === 'me' && !onMe }}
        {...(web && active ? { 'aria-current': 'page' as const } : null)}
        disabled={it.key === 'me' && !onMe}
        accessibilityLabel={it.key === 'me' ? 'Me: your account and sign out' : it.label}
        onPress={it.key === 'me' ? onMe : undefined}
        style={({ pressed }) => [kind === 'bar' ? styles.tab : wide ? styles.row : styles.islandTab, { backgroundColor: bg }, pressed && styles.pressed]}
      >
        <NavIcon kind={it.key} tint={tint} bg={bg} bold={active} />
        <Text maxFontSizeMultiplier={1.3} numberOfLines={1} style={[wide ? styles.rowLabel : styles.label, { color: tint }, active && styles.activeLabel]}>
          {it.label}
        </Text>
      </Pressable>
    );
  });
  const listRole = web ? { role: 'navigation' as const, 'aria-label': 'Main' } : { accessibilityRole: 'tablist' as const };
  if (island)
    return (
      <View style={[styles.strip, { paddingBottom: bottom + ISLAND_PAD }]}>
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

/** The strip's padding above the pill and above the safe area: with the pill, NAV_CHROME_HEIGHT in the layout seam. */
const ISLAND_PAD = 8;

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 6, paddingHorizontal: space.sm, paddingBottom: 4 },
  tab: { width: 68, minHeight: 48, alignItems: 'center', gap: 2 },
  strip: { backgroundColor: color.frame, alignItems: 'center', paddingTop: ISLAND_PAD },
  pill: {
    flexDirection: 'row',
    gap: 2,
    padding: 6,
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
  islandTab: { minWidth: 72, minHeight: touchTarget, paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center', gap: 2 },
  pressed: { opacity: 0.7 },
  sidebar: { flex: 1, gap: space.xs, paddingTop: space.xxl, paddingHorizontal: space.lg },
  brandWide: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: space.sm, paddingBottom: space.xxl },
  row: { minHeight: touchTarget, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: space.md, borderRadius: 10 },
  name: { fontFamily: font.headingBold, fontSize: type.lead.size, color: color.ink },
  label: { fontFamily: font.ui, fontSize: type.small.size },
  rowLabel: { fontFamily: font.ui, fontSize: type.label.size },
  activeLabel: { fontFamily: font.uiSemibold },
});
