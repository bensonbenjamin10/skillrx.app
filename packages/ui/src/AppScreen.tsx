import { color, space } from '@skillrx/tokens';
import { useCallback, useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Keyboard, Platform, RefreshControl, ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AppNav } from './layout';
import { PageFocus } from './pageFocus';
import { SkipLink } from './SkipLink';
import { useAppLayout } from './useLayout';

export interface AppScreenProps {
  children: ReactNode;
  /** The page's own head (its title and line), above the content. In the apps, with `aside` on two columns, it stays put while the list scrolls. */
  header?: ReactNode;
  /**
   * A second pane beside the content where the window has two columns (the Library's preview of the chosen note): it
   * stays in view while the content scrolls. On the web it is never taller than what shows of it above the island: a
   * pane that can give way shrinks, any other scrolls by itself. Ignored on one column, where the page is `header`
   * and `children` alone.
   */
  aside?: ReactNode;
  /** The app's navigation in the shape this window takes: a tab bar (phone) or the floating island (tablet, web). */
  nav: (kind: AppNav) => ReactNode;
  /** Pull to refresh, where the platform has it. */
  refreshing?: boolean;
  onRefresh?: () => void;
  /** Drawn over the main column's scrolling area, above the tab bar and the web's held island (a `Toast`); it takes no touches outside itself. */
  overlay?: ReactNode;
}

const web = Platform.OS === 'web';

/** The room under a page's last block. */
const PAGE_END = 32;
/** The page fades out over its last few points above the held island, never cut through a line (boards *WebIslandShort). */
const FADE = 12;
/** The least the web's pane that stays in view is capped to: in a window too short for that it runs under the fold, like any content. */
const PANE_MIN = 160;
/**
 * The web's pane that stays in view: stuck under the page's top padding and never taller than what shows of it. That
 * runs from where the pane stands (under the page's head with the page at its top, at the page's top padding once the
 * head has scrolled away) down to the island's fade, so the pane's foot always shows, in a short window as well
 * (design pass on PR 61, W4). A pane whose own content can give way shrinks to it (the Library's preview keeps its
 * button in view); any other scrolls by itself.
 */
const stuck = (top: number, cap: number | null): object => ({ position: 'sticky', top, ...(cap === null ? null : { maxHeight: Math.max(cap, PANE_MIN), overflowY: 'auto' }) });
/** The web's island, held at the foot of the page's scroller while the page moves under it. */
const pinned: object = { position: 'sticky', bottom: 0, zIndex: 1 };
/** Focus lands on the page from "Skip to content" and when a tab opens: the page itself shows no ring. */
const quiet: object = { outlineStyle: 'none' };
const fade: object = { position: 'absolute', left: 0, right: 0, top: -FADE, height: FADE, backgroundImage: `linear-gradient(to bottom, transparent, ${color.frame})` };

/** Whether the on-screen keyboard is up (phone and tablet apps; never on the web, where the browser handles it). */
function useKeyboardUp(): boolean {
  const [up, setUp] = useState(false);
  useEffect(() => {
    if (web) return;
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
export function AppScreen({ children, header, aside, nav, refreshing, onRefresh, overlay }: AppScreenProps) {
  const l = useAppLayout();
  const keyboard = useKeyboardUp();
  const top = l.top;
  const pad = { paddingHorizontal: l.gutter, paddingTop: top };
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
  // How far under the page's top padding its panes start (the head's height and the step under it; a strip arriving
  // in the head moves them), and how much of that has scrolled away.
  const [head, setHead] = useState(0);
  const from = header ? head + space.xl : 0;
  const [gone, setGone] = useState(0);
  const onScroll = useCallback((e: NativeSyntheticEvent<NativeScrollEvent>) => setGone(Math.min(Math.max(0, e.nativeEvent.contentOffset.y), from)), [from]);
  // Top-aligned at every size (round 2, A38): a centred column jumps whenever its content changes height.
  const scroller =
    two && !web ? (
      // The apps: the head stays, the list scrolls in its own column, the pane beside it scrolls only by itself.
      <View style={[styles.fill, pad]}>
        <View style={[styles.fill, styles.page, styles.headed, { width: l.contentWidth }]}>
          {header}
          <View style={styles.panes}>
            <ScrollView style={styles.fill} contentContainerStyle={styles.pane} refreshControl={refresh}>
              {children}
            </ScrollView>
            <ScrollView style={styles.fill} contentContainerStyle={styles.pane}>
              {aside}
            </ScrollView>
          </View>
        </View>
      </View>
    ) : (
      <ScrollView
        // The held island's room is out of view to the browser: what it scrolls to, and a page of Page Down, stop above it.
        style={[styles.fill, under ? ({ scrollPaddingBottom: under } as object) : null]}
        contentContainerStyle={inScroll ? [styles.footUp, styles.apart, { paddingTop: top }] : [styles.scroll, pad]}
        refreshControl={refresh}
        onLayout={web ? (e) => setRoom(e.nativeEvent.layout.height) : undefined}
        // Only a page with a pane beside it listens, and only until its head has scrolled away.
        onScroll={web && two ? onScroll : undefined}
        scrollEventThrottle={16}
      >
        {/* Always this slot, filled or not, so the page under it is never mounted again when the window changes shape. */}
        {inScroll ? (
          <View style={l.navPinned ? pinned : null} onLayout={(e) => setStrip(e.nativeEvent.layout.height)}>
            {l.navPinned ? <View pointerEvents="none" style={fade} /> : null}
            {nav('island')}
          </View>
        ) : null}
        {/* Centred between the gutters: upright, the column is narrower than the window (ADR-0013), under its island. */}
        <View
          ref={page}
          role={web ? 'main' : undefined}
          tabIndex={web ? -1 : undefined}
          style={[styles.page, header ? styles.headed : null, { width: l.contentWidth }, web ? quiet : null, inScroll ? styles.ended : null]}
        >
          {header ? <View onLayout={web ? (e) => setHead(e.nativeEvent.layout.height) : undefined}>{header}</View> : null}
          {/* One tree on one column and on two, so a browser window resized across them keeps the page as it is. On
              two (the web) the whole page scrolls, wheel and keys anywhere, and the pane sticks in view beside it. */}
          <View style={two ? styles.beside : null}>
            <View style={two ? styles.fill : null}>{children}</View>
            {two ? <View style={[styles.fill, stuck(top, room > 0 ? room - under - top - Math.max(0, from - gone) - FADE : null)]}>{aside}</View> : null}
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
  return (
    <PageFocus.Provider value={focusPage}>
      {web ? (
        // Drawn from the foot up, so the navigation is first in the source and still under the page.
        <SafeAreaView style={[styles.root, styles.footUp]} edges={['top', 'left', 'right']}>
          <SkipLink onPress={focusPage} />
          {foot}
          {main}
        </SafeAreaView>
      ) : (
        <SafeAreaView style={styles.root} edges={['top', 'left', 'right']}>
          {main}
          {foot}
        </SafeAreaView>
      )}
    </PageFocus.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.frame },
  // A column laid from its foot: the first child in the source is drawn last. Its content still starts at the top.
  footUp: { flexDirection: 'column-reverse', justifyContent: 'flex-end' },
  // The scroller's content with the island in it: the page at the top, the island at the foot of a window it does not fill.
  apart: { flexGrow: 1, justifyContent: 'space-between' },
  // The room under the page, above the island in the same scroller.
  ended: { marginBottom: PAGE_END },
  fill: { flex: 1 },
  scroll: { flexGrow: 1, paddingBottom: PAGE_END },
  page: { alignSelf: 'center' },
  // The page's head sits a step above its content.
  headed: { gap: space.xl },
  panes: { flex: 1, flexDirection: 'row', gap: space.xxl },
  beside: { flexDirection: 'row', gap: space.xxl, alignItems: 'flex-start' },
  pane: { paddingBottom: PAGE_END },
  bar: { backgroundColor: color.surface, borderTopWidth: 1, borderTopColor: color.border },
});
