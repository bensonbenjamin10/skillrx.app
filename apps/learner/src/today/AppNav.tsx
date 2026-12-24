import { color, level, radius, space } from '@skillrx/tokens';
import { ISLAND } from '@skillrx/ui';
import type { AppNav as NavKind } from '@skillrx/ui';
import { Link, router } from 'expo-router';
import type { ReactElement } from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useShortcutsOn } from '../nav/shortcutPref';
import { TabTip } from '../nav/TabTip';
import { tabKeysId } from '../nav/tipState';
import { TAB_KEYS, useFocusPageOnArrival, useTabShortcuts } from '../nav/useTabShortcuts';
import { useOpenTab, useTabLink } from '../nav/useTabLink';
import { NavTab } from './NavTab';

const TODAY = { key: 'today', label: 'Today', href: '/today' } as const;
const LIBRARY = { key: 'library', label: 'Library', href: '/library' } as const;
const SEARCH = { key: 'search', label: 'Search', href: '/search' } as const;
const ME = { key: 'me', label: 'Me', href: null } as const;
/** A phone's bar holds Search as a tab (ADR-0036); the island ends with it, as a door past a divider (ADR-0032). */
const ITEMS = { bar: [TODAY, LIBRARY, SEARCH, ME], island: [TODAY, LIBRARY, ME] } as const;

type Item = (typeof ITEMS)[NavKind][number];

/** The tabs that are pages of their own (Search on a phone only). */
export type AppTab = 'today' | 'library' | 'search';

const web = Platform.OS === 'web';

/**
 * The app's navigation (boards "Today", TodayIsland*, *WebIsland*; ADR-0013): a tab bar on phones; on tablets and the
 * web the floating island, a pill only as wide as its tabs, centred in its own strip below the page. No wordmark: the
 * browser tab's title and icon carry the brand, as the app's icon does on a tablet. Live joins it last (D-27). Me holds
 * sign-out for now.
 * On the web it is a navigation landmark: each page a real link (the current one marked) whose click Back undoes
 * (`useTabLink`); Me a button that opens its menu; and each has a two-key shortcut, "g" then its letter
 * (`useTabShortcuts`), unless the doctor switched the shortcuts off in Me. While they are on, the island's tabs show
 * their keys in a tip (`TabTip`, board WebIslandKeys) and a screen reader hears them after each tab's name, as its
 * description (a sequence, which `aria-keyshortcuts` cannot say, so that is not set). When its page comes to the
 * front the keyboard's focus moves to the page (`useFocusPageOnArrival`). In the apps a tab list: a tab replaces the
 * page it leaves, without a slide, so the tabs never pile up behind Back (`app/_layout.tsx`).
 */
export function AppNav({ kind, current, onMe, meOpen = false }: { kind: NavKind; current: AppTab; onMe?: () => void; meOpen?: boolean }) {
  const island = kind === 'island';
  const { bottom } = useSafeAreaInsets();
  const toTab = useTabLink();
  const openTab = useOpenTab();
  useTabShortcuts(onMe);
  const keys = useShortcutsOn();
  // The keys as a tab's description, and on the island as its tip: only where they are read.
  const described = (tab: Item['key']) => (keys ? { 'aria-describedby': tabKeysId(tab) } : null);
  const tipped = (it: Item, tab: ReactElement) =>
    keys && island ? (
      <TabTip key={it.key} name={it.label} letter={TAB_KEYS[it.key].toUpperCase()}>
        {tab}
      </TabTip>
    ) : (
      tab
    );
  useFocusPageOnArrival();
  const items = ITEMS[kind].map((it: Item) => {
    // While Me's menu is open, Me is the active tab (round 2, A44).
    const active = it.key === (meOpen ? 'me' : current);
    if (it.href === null)
      // Me opens its menu, so on the web it is a button that says so and whether the menu is open (review M5).
      return tipped(
        it,
        <NavTab
          key={it.key}
          kind={kind}
          icon={it.key}
          label={it.label}
          active={active}
          accessibilityRole={web ? 'button' : 'tab'}
          accessibilityState={web ? { disabled: !onMe } : { selected: active, disabled: !onMe }}
          {...(web ? { 'aria-haspopup': 'dialog' as const, 'aria-expanded': meOpen } : null)}
          {...described(it.key)}
          disabled={!onMe}
          accessibilityLabel="Me: your account and sign out"
          onPress={onMe}
        />,
      );
    const here = it.key === current;
    // On the web a page is a real link (open in a new tab, copy its address), marked when it is the page you are on.
    if (web)
      return tipped(
        it,
        <Link key={it.key} href={it.href} onPress={(e) => toTab(it.key, it.href, e)} asChild>
          <NavTab kind={kind} icon={it.key} label={it.label} active={active} accessibilityLabel={it.label} {...(here ? { 'aria-current': 'page' as const } : null)} {...described(it.key)} />
        </Link>,
      );
    return <NavTab key={it.key} kind={kind} icon={it.key} label={it.label} active={active} accessibilityRole="tab" accessibilityState={{ selected: active }} accessibilityLabel={it.label} onPress={here ? undefined : () => openTab(it.key, it.href)} />;
  });
  // Read only as a tab's description, never seen and never met on their own: what `aria-describedby` points at
  // (a description is read from a hidden element too).
  const spoken = keys
    ? [...ITEMS[kind].map((it) => it.key), ...(island ? (['search'] as const) : [])].map((k) => <Text key={tabKeysId(k)} nativeID={tabKeysId(k)} style={styles.unseen}>{`G then ${TAB_KEYS[k].toUpperCase()}`}</Text>)
    : null;
  // Search, the island's door (ADR-0032): after a divider, the size and states of a tab, never current (its page has
  // no island). On a phone Search is a tab of the bar instead.
  const searchTab = <NavTab kind={kind} icon="search" label="Search" active={false} accessibilityLabel="Search" {...(keys ? { 'aria-describedby': tabKeysId('search') } : null)} {...(web ? null : { accessibilityRole: 'button' as const, onPress: () => router.push('/search') })} />;
  const search = island ? (
    <>
      <View style={styles.divider} />
      {web && keys ? (
        <TabTip key="search" name="Search" letter={TAB_KEYS.search.toUpperCase()}>
          <Link href="/search" asChild>{searchTab}</Link>
        </TabTip>
      ) : web ? (
        <Link href="/search" asChild>{searchTab}</Link>
      ) : (
        searchTab
      )}
    </>
  ) : null;
  const listRole = web ? { role: 'navigation' as const, 'aria-label': 'Main' } : { accessibilityRole: 'tablist' as const };
  if (island)
    return (
      // A browser window has no safe area: the web's strip has its own measures (boards *WebIsland*).
      <View pointerEvents="box-none" style={[styles.strip, web ? { paddingTop: ISLAND.webStrip.top, paddingBottom: ISLAND.webStrip.bottom } : { paddingBottom: bottom + ISLAND.stripPad }]}>
        <View {...listRole} style={styles.pill}>
          {items}
          {search}
          {spoken}
        </View>
      </View>
    );
  return (
    <View style={styles.bar} {...listRole}>
      {items}
      {spoken}
    </View>
  );
}

const styles = StyleSheet.create({
  unseen: { display: 'none' },
  divider: { width: ISLAND.divider.width, height: ISLAND.divider.height, marginHorizontal: ISLAND.divider.marginX, alignSelf: 'center', backgroundColor: color.line },
  bar: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: 6, paddingHorizontal: space.sm, paddingBottom: 4 },
  // The screen gives the strip its ground: none where the island floats over the Library's panes (ADR-0035 §1).
  strip: { alignItems: 'center', paddingTop: ISLAND.stripPad },
  pill: {
    flexDirection: 'row',
    gap: ISLAND.gap,
    padding: ISLAND.pillPad,
    backgroundColor: color.surface,
    borderColor: color.control,
    borderWidth: 1,
    borderRadius: radius.pill,
    // Level 2: it floats above the page (premium pass SH2).
    ...level.float,
  },
});
