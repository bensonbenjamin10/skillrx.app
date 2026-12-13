import { color, radius, space } from '@skillrx/tokens';
import { ISLAND } from '@skillrx/ui';
import type { AppNav as NavKind } from '@skillrx/ui';
import { Link, router } from 'expo-router';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusPageOnArrival, useTabShortcuts } from '../nav/useTabShortcuts';
import { useTabLink } from '../nav/useTabLink';
import { NavTab } from './NavTab';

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
 * The app's navigation (boards "Today", TodayIsland*, *WebIsland*; ADR-0013): a tab bar on phones; on tablets and the
 * web the floating island, a pill only as wide as its tabs, centred in its own strip below the page. No wordmark: the
 * browser tab's title and icon carry the brand, as the app's icon does on a tablet. Live joins it last (D-27). Me holds
 * sign-out for now.
 * On the web it is a navigation landmark: each page a real link (the current one marked) whose click Back undoes
 * (`useTabLink`); Me a button that opens its menu; and each has a two-key shortcut, "g" then its letter
 * (`useTabShortcuts`; a sequence, which `aria-keyshortcuts` cannot say, so it is not set). When its page comes to the
 * front the keyboard's focus moves to the page (`useFocusPageOnArrival`). In the apps a tab list: a tab replaces the
 * page it leaves, without a slide, so the tabs never pile up behind Back (`app/_layout.tsx`).
 */
export function AppNav({ kind, current, onMe, meOpen = false }: { kind: NavKind; current: AppTab; onMe?: () => void; meOpen?: boolean }) {
  const island = kind === 'island';
  const { bottom } = useSafeAreaInsets();
  const toTab = useTabLink();
  useTabShortcuts(onMe);
  useFocusPageOnArrival();
  const items = ITEMS.map((it) => {
    // While Me's menu is open, Me is the active tab (round 2, A44).
    const active = it.key === (meOpen ? 'me' : current);
    if (it.href === null)
      // Me opens its menu, so on the web it is a button that says so and whether the menu is open (review M5).
      return (
        <NavTab
          key={it.key}
          kind={kind}
          icon={it.key}
          label={it.label}
          active={active}
          accessibilityRole={web ? 'button' : 'tab'}
          accessibilityState={web ? { disabled: !onMe } : { selected: active, disabled: !onMe }}
          {...(web ? { 'aria-haspopup': 'dialog' as const, 'aria-expanded': meOpen } : null)}
          disabled={!onMe}
          accessibilityLabel="Me: your account and sign out"
          onPress={onMe}
        />
      );
    const here = it.key === current;
    // On the web a page is a real link (open in a new tab, copy its address), marked when it is the page you are on.
    if (web)
      return (
        <Link key={it.key} href={it.href} onPress={(e) => toTab(it.key, it.href, e)} asChild>
          <NavTab kind={kind} icon={it.key} label={it.label} active={active} accessibilityLabel={it.label} {...(here ? { 'aria-current': 'page' as const } : null)} />
        </Link>
      );
    return <NavTab key={it.key} kind={kind} icon={it.key} label={it.label} active={active} accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={it.label} onPress={here ? undefined : () => router.replace(it.href)} />;
  });
  const listRole = web ? { role: 'navigation' as const, 'aria-label': 'Main' } : { accessibilityRole: 'tablist' as const };
  if (island)
    return (
      // A browser window has no safe area: the web's strip has its own measures (boards *WebIsland*).
      <View style={[styles.strip, web ? { paddingTop: ISLAND.webStrip.top, paddingBottom: ISLAND.webStrip.bottom } : { paddingBottom: bottom + ISLAND.stripPad }]}>
        <View {...listRole} style={styles.pill}>
          {items}
        </View>
      </View>
    );
  return (
    <View style={styles.bar} {...listRole}>
      {items}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 6, paddingHorizontal: space.sm, paddingBottom: 4 },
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
});
