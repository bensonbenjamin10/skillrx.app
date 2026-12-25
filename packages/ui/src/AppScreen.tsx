import { color, space } from '@skillrx/tokens';
import { useCallback, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Platform, RefreshControl, ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppNav } from './layout';
import { PageFocus } from './pageFocus';
import { SkipLink } from './SkipLink';
import { APP_PANEL_WIDTH } from './panel';
import { useKeyboardUp } from './useKeyboardUp';
import { useAppLayout, useBesidePanel } from './useLayout';

export interface AppScreenProps {
  children: ReactNode;
  /** The page's own head (its title and line), above the content. In the apps, with `aside` on two columns, it stays put while the list scrolls. */
  header?: ReactNode;
  /**
   * A second pane beside the content where the window has two columns (the Library's preview of the chosen note): it
   * stays in view while the content scrolls, and scrolls by itself only when it is taller than the window. Ignored
   * on one column, where the page is `header` and `children` alone.
   */
  aside?: ReactNode;
  /**
   * The pane takes the whole room it has, however little it holds, so what sits at its foot stays at the foot (Ask Rx
   * beside Search's results, its field at the pane's foot: design P3). Only with `aside`.
   */
  asideFills?: boolean;
  /** The app's navigation in the shape this window takes: a tab bar (phone) or the floating island (tablet, web). */
  nav: (kind: AppNav) => ReactNode;
  /** Pull to refresh, where the platform has it. */
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Drawn over the main column's scrolling area, above the tab bar and the web's held island (a `Toast`); it takes no touches outside itself. */
  overlay?: ReactNode;
  /**
   * A panel at the right, the window's full height (Plan with Rx beside Today, boards PlanTablet and PlanWeb): the
   * page and its island are laid out for the window less the panel. Only where `usePanelFits()`. A page that can have
   * one passes `null` while it is closed, so opening it never mounts the page again.
   */
  panel?: ReactNode;
  /** The scroller that holds `children` (a page that jumps to a place in its list: the Library's sections). */
  scrollRef?: RefObject<ComponentRef<typeof ScrollView> | null>;
  /**
   * Edge to edge on a white page (the Library in one pane, ADR-0035 §1): no gutter, no top padding and no width of its
   * own. The page's rows bring their own gutter, so a rule or a tinted block runs the window's width.
   */
  edge?: boolean;
  /** The colour under the status bar, where the page starts with a band of its own (Me's moving notes). */
  sky?: string;
  /** That scroller's scrolling, every frame or so (a head that turns compact past a line, never sized from it). */
  onScroll?: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
}

const web = Platform.OS === 'web';

/** The room under a page's last block. */
const PAGE_END = 32;
/** The least a pane that stays in view is ever held to: in a window too short for more it runs on, and the page scrolls to its foot. */
const PANE_LEAST = 120;
/**
 * The web's pane that stays in view: stuck under the page's top padding, never taller than the room it has. A pane
 * whose own content can give way shrinks to that (the Library's preview keeps its button in view); any other scrolls
 * by itself. `room` is the page scroller's height less what is held over its foot, `ahead` how far below where it
 * sticks the pane stands now: under the page's head until the page has scrolled past it. Without `ahead` its foot
 * would start under the held island by the head's height.
 */
const stuck = (top: number, room: number, ahead: number, fills?: boolean): object => ({
  position: 'sticky',
  top,
  ...(room > 0 ? { [fills ? 'height' : 'maxHeight']: Math.max(PANE_LEAST, room - top - ahead - PAGE_END), overflowY: 'auto' } : null),
});
/** The web's island, held at the foot of the page's scroller while the page moves under it. */
const pinned: object = { position: 'sticky', bottom: 0, zIndex: 1 };
/** Focus lands on the page from "Skip to content" and when a tab opens: the page itself shows no ring. */
const quiet: object = { outlineStyle: 'none' };
/** The page fades out over its last few points above the held island, never cut through a line (boards *WebIslandShort). */
const FADE = 12;
const fade = (ground: string): object => ({ position: 'absolute', left: 0, right: 0, top: -FADE, height: FADE, backgroundImage: `linear-gradient(to bottom, transparent, ${ground})` });

/**
 * The signed-in app's screens (Today, Library, a phone's Search): safe area, navigation, gutters and the main column's width are
 * inherited from the layout seam, never re-decided by a screen. On a tablet the floating island sits in its own strip
 * below the page (ADR-0013), so nothing scrolls under it; it steps aside while the keyboard is up. A page
 * with a second pane (`aside`) gets two panes on two columns: in the apps the list scrolls in its own column beside a
 * pane that stays put; on the web the page scrolls as one and the pane sticks in view.
 *
 * On the web the navigation comes first in the page's source, after "Skip to content", so a keyboard reaches the tabs
 * before the page's links and not after every one of them; it is drawn at the foot all the same. The web's island is
 * the last block of the page's own scroller, held at its foot (ADR-0017): the wheel scrolls the page from over it, and
 * the scrollbar runs the window's height. Its strip is opaque, the page fades out above it, and the scroller counts the
 * strip's room as out of view, so a control the keyboard reaches is never left behind it. In a short browser window it
 * is not held: it ends the page and scrolls with it (`navPinned`). Focus sent to the page ("Skip to content", a tab
 * opened) lands inside the scroller, so the keys that scroll keep working.
 */
export function AppScreen({ children, header, aside, asideFills, nav, refreshing, onRefresh, overlay, panel, scrollRef, onScroll, edge, sky }: AppScreenProps) {
  const l = useAppLayout(panel ? APP_PANEL_WIDTH : 0);
  // The web page beside an open panel keeps its left edge and its island where they were (board PlanWebIsland).
  const beside = useBesidePanel();
  const placed = web && !!panel;
  const keyboard = useKeyboardUp();
  const { top: bar } = useSafeAreaInsets();
  const behindBar = sky && bar ? <View pointerEvents="none" style={[styles.behindBar, { height: bar, backgroundColor: sky }]} /> : null;
  const top = edge ? 0 : placed ? beside.top : l.top;
  const pad = edge ? null : { paddingHorizontal: l.gutter, paddingTop: top };
  const ground = edge ? color.surface : color.frame;
  // The web's island: the scroller's last block, first in its source (a column drawn from the foot up).
  const inScroll = web && l.nav === 'island';
  const page = useRef<ComponentRef<typeof View>>(null);
  // The page keeps its place (a browser would otherwise scroll what it focuses into view), and a control inside it
  // that already has the focus keeps it.
  const focusPage = useCallback(() => {
    const el = page.current as { contains(node: unknown): boolean; focus(o: { preventScroll: boolean }): void } | null;
    const held = (globalThis as { document?: { activeElement: unknown } }).document?.activeElement;
    if (el && !(held && el.contains(held))) el.focus({ preventScroll: true });
  }, []);
  const refresh = onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={color.teal} /> : undefined;
  const two = aside !== undefined && l.columns === 2;
  // The web's page scroller's height: what a pane that stays in view may take before it scrolls by itself.
  const [room, setRoom] = useState(0);
  // The held island's height: the room it takes from that pane, and from anything drawn over the page.
  const [strip, setStrip] = useState(0);
  const under = inScroll && l.navPinned ? strip : 0;
  // The page's head, measured: it stands between the page's top and a pane that stays in view until the page has
  // scrolled past it. Measured from the head itself, at one column too: a browser tells of a box that changes size
  // (an offline strip added), never of one that only moves, and only of a box it has watched since it was mounted.
  const [head, setHead] = useState<number | null>(null);
  const lead = header ? (head ?? 0) + space.xl : 0;
  // How much of that the page has scrolled past, and no further: nothing is drawn again once the pane is stuck.
  const [past, setPast] = useState(0);
  const track = web && aside !== undefined;
  const scrolled = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      onScroll?.(e);
      if (track) setPast(Math.max(0, Math.min(e.nativeEvent.contentOffset.y, lead)));
    },
    [onScroll, track, lead],
  );
  // The window's foot cuts the pane as the held island does (a page that draws no island: Search). Only a window too
  // short to hold an island keeps the pane's whole room from the start, and the page scrolls to its foot. Until the
  // head is measured the pane has no limit, as before the page's own room is known: never one frame at a height it
  // then leaves.
  const ahead = l.navPinned ? lead - Math.min(past, lead) : 0;
  const measured = !header || head !== null;
  // Top-aligned at every size (round 2, A38): a centred column jumps whenever its content changes height.
  const scroller =
    two && !web ? (
      // The apps: the head stays, the list scrolls in its own column, the pane beside it scrolls only by itself.
      <View style={[styles.fill, pad]}>
        <View style={[styles.fill, styles.page, styles.headed, { width: l.contentWidth }]}>
          {header}
          <View style={styles.panes}>
            <ScrollView ref={scrollRef} style={styles.fill} contentContainerStyle={styles.pane} refreshControl={refresh} onScroll={onScroll} scrollEventThrottle={onScroll ? 16 : undefined}>
              {children}
            </ScrollView>
            {asideFills ? (
              // A pane that fills holds its own foot (Ask Rx's field) and scrolls inside itself.
              <View style={[styles.fill, styles.pane]}>{aside}</View>
            ) : (
              <ScrollView style={styles.fill} contentContainerStyle={styles.pane}>
                {aside}
              </ScrollView>
            )}
          </View>
        </View>
      </View>
    ) : (
      <ScrollView
        ref={scrollRef}
        // A first tap on Find's results opens one, with the keyboard still up.
        keyboardShouldPersistTaps={edge ? 'handled' : undefined}
        onScroll={track ? scrolled : onScroll}
        scrollEventThrottle={track || onScroll ? 16 : undefined}
        // The held island's room is out of view to the browser: what it scrolls to, and a page of Page Down, stop above it.
        style={[styles.fill, under ? ({ scrollPaddingBottom: under } as object) : null]}
        contentContainerStyle={inScroll ? [styles.footUp, styles.apart, { paddingTop: top }] : [styles.scroll, pad]}
        refreshControl={refresh}
        onLayout={web ? (e) => setRoom(e.nativeEvent.layout.height) : undefined}
      >
        {/* Always this slot, filled or not, so the page under it is never mounted again when the window changes shape. */}
        {inScroll ? (
          <View style={[l.navPinned ? pinned : null, { backgroundColor: ground }, placed ? { paddingLeft: 2 * beside.islandShift } : null]} onLayout={(e) => setStrip(e.nativeEvent.layout.height)}>
            {l.navPinned ? <View pointerEvents="none" style={fade(ground)} /> : null}
            {nav('island')}
          </View>
        ) : null}
        {/* Centred between the gutters: upright, the column is narrower than the window (ADR-0013), under its island. */}
        <View
          ref={page}
          role={web ? 'main' : undefined}
          tabIndex={web ? -1 : undefined}
          style={[styles.page, header ? styles.headed : null, placed ? { alignSelf: 'flex-start', marginLeft: beside.left, width: beside.width } : edge ? styles.edge : { width: l.contentWidth }, web ? quiet : null, inScroll ? styles.ended : null]}
        >
          {web && header ? <View onLayout={(e) => setHead(e.nativeEvent.layout.height)}>{header}</View> : header}
          {/* One tree on one column and on two, so a browser window resized across them keeps the page as it is. On
              two (the web) the whole page scrolls, wheel and keys anywhere, and the pane sticks in view beside it. */}
          <View style={two ? styles.beside : null}>
            <View style={two ? styles.fill : null}>{children}</View>
            {two ? <View style={[styles.fill, stuck(top, measured ? room - under : 0, ahead, asideFills)]}>{aside}</View> : null}
          </View>
        </View>
      </ScrollView>
    );
  // Always the same tree, so an overlay coming and going never remounts the content under it.
  const main = (
    <View style={styles.fill}>
      {scroller}
      {overlay ? <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { bottom: under }]}>{overlay}</View> : null}
    </View>
  );
  const foot = l.nav === 'bar' ? <SafeAreaView edges={['bottom']} style={styles.bar}>{nav('bar')}</SafeAreaView> : keyboard || inScroll ? null : nav('island');
  const screen = (
    <PageFocus.Provider value={focusPage}>
      {web ? (
        // Drawn from the foot up, so the navigation is first in the source and still under the page.
        <SafeAreaView style={[styles.root, styles.footUp, { backgroundColor: ground }]} edges={['top', 'left', 'right']}>
          <SkipLink onPress={focusPage} />
          {behindBar}
          {foot}
          {main}
        </SafeAreaView>
      ) : (
        <SafeAreaView style={[styles.root, { backgroundColor: ground }]} edges={['top', 'left', 'right']}>
          {behindBar}
          {main}
          {foot}
        </SafeAreaView>
      )}
    </PageFocus.Provider>
  );
  // Only a page that can have a panel gets the row: every other screen's tree stays as it was (the web shell's island,
  // its one [role=main] and the tab layers depend on it). The panel stands outside the page's main.
  if (panel === undefined) return screen;
  return (
    <View style={[styles.root, styles.row]}>
      {screen}
      {panel ? (
        <SafeAreaView style={styles.panel} edges={['top', 'right', 'bottom']}>
          {panel}
        </SafeAreaView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.frame },
  row: { flexDirection: 'row' },
  behindBar: { position: 'absolute', top: 0, left: 0, right: 0 },
  panel: { width: APP_PANEL_WIDTH, backgroundColor: color.surface, borderLeftWidth: 1, borderLeftColor: color.border },
  // A column laid from its foot: the first child in the source is drawn last. Its content still starts at the top.
  footUp: { flexDirection: 'column-reverse', justifyContent: 'flex-end' },
  // The scroller's content with the island in it: the page at the top, the island at the foot of a window it does not fill.
  apart: { flexGrow: 1, justifyContent: 'space-between' },
  // The room under the page, above the island in the same scroller.
  ended: { marginBottom: PAGE_END },
  fill: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: PAGE_END },
  page: { alignSelf: 'center' },
  edge: { alignSelf: 'stretch' },
  // The page's head sits a step above its content.
  headed: { gap: space.xl },
  panes: { flex: 1, flexDirection: 'row', gap: space.xxl },
  beside: { flexDirection: 'row', gap: space.xxl, alignItems: 'flex-start' },
  pane: { paddingBottom: PAGE_END },
  bar: { backgroundColor: color.surface, borderTopWidth: 1, borderTopColor: color.border },
});
