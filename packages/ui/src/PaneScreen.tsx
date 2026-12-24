import { color } from '@skillrx/tokens';
import { useCallback, useRef, useState, type ComponentRef, type ReactElement, type ReactNode, type RefObject } from 'react';
import { Platform, RefreshControl, ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { AppNav } from './layout';
import { PageFocus } from './pageFocus';
import { SkipLink } from './SkipLink';
import { useKeyboardUp } from './useKeyboardUp';

/** One of a page's panes: its own ground, a head that stays, and a list that scrolls by itself. */
export interface Pane {
  key: string;
  /** What a screen reader calls it ("Parts of the book"). */
  label: string;
  /** Its width; left out, it takes the room the others leave. */
  width?: number;
  ground: string;
  /** Stays over the list while it scrolls. */
  head?: ReactNode;
  children: ReactNode;
  scrollRef?: RefObject<ComponentRef<typeof ScrollView> | null>;
  onScroll?: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
}

export interface PaneScreenProps {
  /** Side by side, in reading order. */
  panes: readonly Pane[];
  /** The pane that is the page itself (`key`): "Skip to content" and the keyboard's scrolling keys go to it. */
  main: string;
  /** Over every pane, as wide as the window. */
  top?: ReactNode;
  nav: (kind: AppNav) => ReactNode;
  overlay?: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}

const web = Platform.OS === 'web';
/** Over the island's own ground a list fades out, never cut through a line. */
const FADE = 32;
/** The apps draw the fade as bands (no gradient view in the app). */
const BANDS = 8;
/** The room under a list's last row, above the island. */
const END = 24;
/** The island's strip before it is measured, so the first frame already ends clear of it. */
const STRIP = 84;
const quiet: object = { outlineStyle: 'none' };

/**
 * A page of panes that fill the window and scroll apart (ADR-0035 §1; the Library on tablets and the web). Each pane runs
 * to the window's edges on its own ground, its head stays while its list moves, and the floating island stands over them
 * all: every list fades into its ground above the island and ends clear of it. The status bar lies on the panes, or on
 * `top` where there is one. The island is first in the web's source, after "Skip to content", as on every tab.
 */
export function PaneScreen({ panes, main, top, nav, overlay, refreshing, onRefresh }: PaneScreenProps) {
  const inset = useSafeAreaInsets();
  const keyboard = useKeyboardUp();
  const [strip, setStrip] = useState(STRIP);
  const under = keyboard ? 0 : strip;
  const page = useRef<ComponentRef<typeof View>>(null);
  const focusPage = useCallback(() => {
    const el = page.current as { contains(node: unknown): boolean; focus(o: { preventScroll: boolean }): void } | null;
    const held = (globalThis as { document?: { activeElement: unknown } }).document?.activeElement;
    if (el && !(held && el.contains(held))) el.focus({ preventScroll: true });
  }, []);
  const island = keyboard ? null : (
    <View pointerEvents="box-none" style={styles.island} onLayout={(e) => setStrip(e.nativeEvent.layout.height)}>
      {nav('island')}
    </View>
  );
  return (
    <PageFocus.Provider value={focusPage}>
      <SafeAreaView style={styles.root} edges={['left', 'right']}>
        {web ? <SkipLink onPress={focusPage} /> : null}
        {web ? island : null}
        {top ? <View style={[styles.top, { paddingTop: inset.top }]}>{top}</View> : null}
        <View style={styles.row}>
          {panes.map((p, i) => (
            <View key={p.key} style={[p.width ? { width: p.width } : styles.fill, { backgroundColor: p.ground }, i < panes.length - 1 ? styles.edge : null]}>
              <PaneBody pane={p} inset={top ? 0 : inset.top} under={under} page={p.key === main ? page : undefined} refresh={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={color.teal} /> : undefined} />
              {under ? <Foot ground={p.ground} height={under} /> : null}
            </View>
          ))}
        </View>
        {overlay ? <View pointerEvents="box-none" style={[StyleSheet.absoluteFill, { top: inset.top, bottom: under }]}>{overlay}</View> : null}
        {web ? null : island}
      </SafeAreaView>
    </PageFocus.Provider>
  );
}

/** The web keeps the head inside the scroller, stuck to its top, so the wheel and Page Down work from over it too. */
function PaneBody({ pane, inset, under, page, refresh }: { pane: Pane; inset: number; under: number; page?: RefObject<ComponentRef<typeof View> | null>; refresh?: ReactElement }) {
  const [headH, setHeadH] = useState(0);
  const head = pane.head ? (
    <View style={[{ backgroundColor: pane.ground, paddingTop: inset }, web ? (stuck as object) : null]} onLayout={web ? (e) => setHeadH(e.nativeEvent.layout.height) : undefined}>
      {pane.head}
    </View>
  ) : null;
  const names = web ? { role: page ? ('main' as const) : ('region' as const), 'aria-label': pane.label } : null;
  return (
    <>
      {web ? null : head}
      <ScrollView
        ref={pane.scrollRef}
        keyboardShouldPersistTaps="handled"
        style={[styles.fill, web ? ({ scrollPaddingTop: headH, scrollPaddingBottom: under } as object) : null]}
        contentContainerStyle={{ paddingTop: pane.head ? 0 : inset, paddingBottom: under + END }}
        onScroll={pane.onScroll}
        scrollEventThrottle={pane.onScroll ? 16 : undefined}
        refreshControl={refresh as never}
      >
        <View ref={page} {...names} tabIndex={web && page ? -1 : undefined} style={web ? quiet : null}>
          {web ? head : null}
          {pane.children}
        </View>
      </ScrollView>
    </>
  );
}

const stuck = { position: 'sticky', top: 0, zIndex: 1 };

/** The pane's ground under the island, with the list fading into it. */
function Foot({ ground, height }: { ground: string; height: number }) {
  return (
    <View pointerEvents="none" style={[styles.foot, { height: height + FADE }]}>
      {web ? (
        <View style={[{ height: FADE }, { backgroundImage: `linear-gradient(to bottom, ${ground}00, ${ground})` } as object]} />
      ) : (
        Array.from({ length: BANDS }, (_, i) => <View key={i} style={{ height: FADE / BANDS, backgroundColor: ground, opacity: (i + 1) / (BANDS + 1) }} />)
      )}
      <View style={[styles.fill, { backgroundColor: ground }]} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: color.surface },
  top: { backgroundColor: color.surface },
  row: { flex: 1, minHeight: 0, flexDirection: 'row' },
  fill: { flex: 1, minWidth: 0 },
  edge: { borderRightWidth: 1, borderRightColor: color.line },
  foot: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  island: { position: 'absolute', left: 0, right: 0, bottom: 0, zIndex: 2 },
});
