import { color } from '@skillrx/tokens';
import { useEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode, type RefObject } from 'react';
import { Platform, ScrollView, StyleSheet, View, type NativeScrollEvent, type NativeSyntheticEvent, type ViewStyle } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { ContentsDrawer, ReaderContents, type ReaderContentsValue } from './ContentsDrawer';
import { READER_PILL, readerPillBottom, topShift } from './readerLayout';
import { SideSlot, type ReaderLog } from './SideSlot';
import { ReaderListHidden, ReaderPanelOpen, useReaderLayout } from './useLayout';

/** The most of the column's height a docked card takes: the note keeps the rest. */
const DOCK_SHARE = '62%';

/**
 * On the web the browser's own scroll anchoring is off: Chromium would move the note itself when the head above the
 * column grows, with a scroll event that ends the reader's hold, and Safari has none. The reader's hold keeps her place,
 * one way everywhere (R1-175, review L1). RN-Web passes the style through as `overflow-anchor: none`.
 */
const NO_BROWSER_ANCHOR = Platform.OS === 'web' ? ({ overflowAnchor: 'none' } as unknown as ViewStyle) : null;

/** What the reader needs of its scroll view: to scroll to a place in the note, and to say how tall it is on screen now. */
export interface Scroller {
  scrollTo(options: { x?: number; y?: number; animated?: boolean }): void;
  measureInWindow?(callback: (x: number, y: number, width: number, height: number) => void): void;
}

export interface ReaderScreenProps {
  /** The note, top to bottom: it scrolls in the column, at the measure the layout seam gives. */
  children: ReactNode;
  /** The page colour of the reading theme (a `readerTheme` token). */
  background: string;
  /** Pinned above the note: the reader's top bar. */
  header?: ReactNode;
  /**
   * Pinned above the column only, between the side panels (the meter's pill, the offline strip): the section list and
   * the panel keep their place when it comes and goes (round 4, R4-06).
   */
  strip?: ReactNode;
  /**
   * Docked at the top of the note's view, under the strip, centred on the column: the pen's bar on a tablet (R1-167
   * device check: floating over the note it hid the top of a picture). It takes its own room: as it comes the note's view
   * starts under it, and the note is scrolled by at most `topRoom()` of its height (`topShift`), the rest pushing the note
   * down; as it goes, that scroll is undone. So a pen on the note keeps the words under it still (R1-167 L7) and only what
   * was above her pen goes under the bar, and a button that opens it pushes the note down, hiding nothing at the view's
   * top (R1-176, Benson's Tab S9: an option she was answering went up behind the bar; review H1).
   */
  top?: ReactNode;
  /** How much of the note's view, from its top, may go under `top` as it comes (read as it lays out). Absent: 0, the note is pushed down. */
  topRoom?: () => number;
  /** The apps' release log: each side slot logs its laid-out width once it settles (`READER_SLOT_WIDTH`, R1-176 review M2). */
  log?: ReaderLog;
  /**
   * The section list, left of the column where the window has room (width from the seam). While an open panel needs
   * its room it gives way, and Contents opens it as a drawer over the note, from the left; given as a function, it is
   * told how to close that drawer (a pick).
   */
  sections?: ReactNode | ((close: () => void) => ReactNode);
  /**
   * The doctor has put the list away with the top bar's Contents button (kept on the device by the screen), and how
   * the button changes that. Without `onListHidden` the button only ever opens the drawer.
   */
  listHidden?: boolean;
  onListHidden?: (hidden: boolean) => void;
  /**
   * The explanation panel, right of the column where the window has room (width from the seam). Null until there is
   * something in it: the space stays open page, with no placeholder.
   */
  panel?: ReactNode;
  /** `rx`: the panel is Ask Rx's, which is wider than the explanation's (the seam sizes the frame for it). */
  panelKind?: 'rx';
  /**
   * Under the note, in the column's own flow (Ask Rx on a tablet held upright): the note scrolls above it and nothing
   * is covered. The seam gives its width; it takes at most {@link DOCK_SHARE} of the column's height.
   */
  dock?: ReactNode;
  /** Docked full-bleed under the note's column, whatever the size: the note scrolls above it (Rx's bar while a phone's sheet is aside). */
  foot?: ReactNode;
  /**
   * The one pill over the foot of the note (`READER_PILL`): centred on the note's column, clear of whatever is docked
   * under the note. It takes no touch but its own, and the note scrolls under it.
   */
  pill?: ReactNode;
  /**
   * Over the note's view in the page colour, fixed while the note scrolls under it, at the column's measure (the
   * reader's opening cover, R2-1): what is in it stays put however far the note is scrolled behind it.
   */
  cover?: ReactNode;
  /** Drawn over everything: the theme picker, the explanation sheet. */
  overlay?: ReactNode;
  /**
   * Wraps the whole of the scroll content: the column with its gutters, the mark lane and the space below the note (the
   * pen's surface, R1-167: ink may start in a margin). Its view is laid out as the content, so nothing moves.
   */
  surface?: (content: ReactNode) => ReactNode;
  /** Colour of the lines between the column and its side panels. */
  edge?: string;
  /** The reading theme's scrim, behind the contents drawer. */
  scrim?: string;
  /** The reading theme's ink, for the drawer's title and ✕. */
  ink?: string;
  scrollRef?: RefObject<Scroller | null>;
  onScroll?: (e: NativeSyntheticEvent<NativeScrollEvent>) => void;
  /** The height of the view the note scrolls in (between the bar and whatever is docked under the note), as it is laid out. */
  onViewHeight?: (height: number) => void;
}

/**
 * The note reader's frame (CLAUDE.md §3 rule 9): full viewport, safe area, the column's measure and the side panels all
 * come from the layout seam (`readerLayoutFor`); the reader never measures the window itself. Everything inside reads
 * the frame with the panel open or closed as it is here.
 */
export function ReaderScreen(props: ReaderScreenProps) {
  return (
    <ReaderPanelOpen.Provider value={props.panel ? (props.panelKind ?? true) : false}>
      <ReaderListHidden.Provider value={!!props.listHidden}>
        <ReaderFrame {...props} />
      </ReaderListHidden.Provider>
    </ReaderPanelOpen.Provider>
  );
}

function ReaderFrame({ children, background, header, strip, top, topRoom, log, sections, listHidden = false, onListHidden, panel, dock, foot, pill, cover, overlay, surface, edge, scrim, ink, scrollRef, onScroll, onViewHeight }: ReaderScreenProps) {
  const { gutter, contentWidth, markLane, sectionsWidth, panelWidth, contents: button, rxWidth } = useReaderLayout();
  const line = edge ? { borderColor: edge } : null;
  const insets = useSafeAreaInsets();
  // Something is docked under the note: the pill stands clear of it, not of the screen's edge.
  const docked = !!foot || (!!dock && rxWidth > 0);
  // The bar's one Contents button (board ReaderLayout, rule 4). Where the list can stand beside the column it shows it
  // and puts it away; elsewhere (a tablet held upright, ADR-0013; or while an open panel has the list's room, rule 3)
  // it opens the list as a drawer, from the left while a panel has the right.
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawer = button === 'drawer' && !!sections;
  const toggle = button === 'toggle' && !!sections && !!onListHidden;
  useEffect(() => {
    if (!drawer) setDrawerOpen(false);
  }, [drawer]);
  const anchor = useRef<ComponentRef<typeof View>>(null);
  const contents = useMemo<ReaderContentsValue | null>(
    () => (drawer ? { kind: 'drawer', open: () => setDrawerOpen(true), expanded: drawerOpen, anchor } : toggle ? { kind: 'toggle', open: () => onListHidden?.(!listHidden), expanded: !listHidden, anchor } : null),
    [drawer, drawerOpen, toggle, listHidden, onListHidden],
  );
  const scroller = useRef<Scroller | null>(null);
  const scrolled = useRef(0);
  const topAt = useRef<{ height: number | null; shifted: number }>({ height: null, shifted: 0 });
  // The docked top came, changed or went: the note scrolls by as much of it as `topRoom` allows, and back as it goes.
  const onTopLayout = (h: number) => {
    const was = topAt.current;
    const r = topShift(was.height, h, scrolled.current, h > (was.height ?? 0) ? (topRoom?.() ?? 0) : 0, was.shifted);
    topAt.current = { height: h, shifted: r.shifted };
    if (r.y !== null) scroller.current?.scrollTo({ y: r.y, animated: false });
  };
  const list = typeof sections === 'function' ? sections(() => setDrawerOpen(false)) : sections;
  const page = (
    <View style={[styles.page, pill ? styles.clearOfPill : null, { paddingLeft: gutter + markLane, paddingRight: gutter }]}>
      <View style={{ width: contentWidth, alignSelf: 'center' }}>{children}</View>
    </View>
  );
  return (
    <ReaderContents.Provider value={contents}>
      <SafeAreaView style={[styles.root, { backgroundColor: background }]} edges={['top', 'bottom', 'left', 'right']}>
        {/* While the drawer is open a screen reader stays in it: TalkBack does not honour a modal view (review r2 N2). */}
        <View style={styles.fill} importantForAccessibility={drawerOpen ? 'no-hide-descendants' : 'auto'}>
          {header}
          <View style={styles.row}>
            {/* The list and the panel open and close in one movement with the note between them (rule 3). No wall
                stands between the list and the note (rule 4). */}
            <SideSlot side="left" width={list ? sectionsWidth : 0} log={log}>
              {sectionsWidth > 0 ? list : null}
            </SideSlot>
            <View style={styles.fill}>
              {strip}
              <View style={[styles.top, { paddingLeft: markLane }]} onLayout={(e) => onTopLayout(e.nativeEvent.layout.height)}>
                {top}
              </View>
              <View style={styles.fill}>
                <ScrollView
                  ref={(r) => {
                    scroller.current = r;
                    if (scrollRef) scrollRef.current = r;
                  }}
                  style={[styles.fill, NO_BROWSER_ANCHOR]}
                  onScroll={(e) => {
                    scrolled.current = e.nativeEvent.contentOffset.y;
                    onScroll?.(e);
                  }}
                  onLayout={onViewHeight ? (e) => onViewHeight(e.nativeEvent.layout.height) : undefined}
                  scrollEventThrottle={64}
                  keyboardShouldPersistTaps="handled"
                  contentContainerStyle={styles.scroll}
                >
                  {surface ? surface(page) : page}
                </ScrollView>
                {cover ? (
                  <View pointerEvents="none" style={[styles.cover, { backgroundColor: background, paddingLeft: gutter + markLane, paddingRight: gutter }]}>
                    <View style={{ width: contentWidth, alignSelf: 'center' }}>{cover}</View>
                  </View>
                ) : null}
                {pill ? (
                  <View pointerEvents="box-none" style={[styles.pill, { paddingLeft: markLane, bottom: readerPillBottom(docked, insets.bottom) }]}>
                    {pill}
                  </View>
                ) : null}
              </View>
              {dock && rxWidth > 0 ? (
                <View style={[styles.dock, { paddingHorizontal: gutter }]}>
                  <View style={[styles.docked, { width: rxWidth }]}>{dock}</View>
                </View>
              ) : null}
              {foot}
            </View>
            {/* No panel yet (nothing to explain): no space is held for it; the column is centred (A3-10). */}
            <SideSlot side="right" width={panel ? panelWidth : 0} style={[styles.panel, line]} log={log}>
              {panelWidth > 0 ? panel : null}
            </SideSlot>
          </View>
        </View>
        {/* Kept while the button's kind changes under an open drawer (a window widened): it closes and hands the keyboard back. */}
        {sections ? (
          <ContentsDrawer open={drawer && drawerOpen} onClose={() => setDrawerOpen(false)} background={background} scrim={scrim ?? color.scrim} edge={edge} ink={ink} anchor={anchor} side={panel && panelWidth > 0 ? 'left' : 'right'}>
            {list}
          </ContentsDrawer>
        ) : null}
        {overlay}
      </SafeAreaView>
    </ReaderContents.Provider>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  row: { flex: 1, flexDirection: 'row', minHeight: 0 },
  fill: { flex: 1 },
  scroll: { flexGrow: 1 },
  // The scroll content: the column with its gutters and the room below the note (the pen's surface wraps it whole).
  page: { flexGrow: 1, paddingBottom: 48 },
  // With a pill over the foot, the note's last control can be scrolled clear of it.
  clearOfPill: { paddingBottom: READER_PILL.noteEnd },
  // Over the whole of the note's view, ending where the pill rests: what is in it sits at its foot.
  pill: { position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'flex-end' },
  top: { alignItems: 'center' },
  cover: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, overflow: 'hidden' },
  dock: { maxHeight: DOCK_SHARE, alignItems: 'center', paddingBottom: 24 },
  docked: { flexShrink: 1, minHeight: 0 },
  panel: { borderLeftWidth: 1 },
});
