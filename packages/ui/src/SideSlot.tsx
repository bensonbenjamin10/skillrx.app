import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Platform, StyleSheet, View, type LayoutChangeEvent, type StyleProp, type ViewStyle } from 'react-native';
import { sideHeldWidth } from './readerLayout';
import { READER_MOVE, useReaderCut, useReaderMoved } from './readerMove';
import { useWindowShape } from './useLayout';

/** The app's release log for a typed code and its detail (the learner's `logCode`): `packages/ui` writes no log itself. */
export type ReaderLog = (code: string, detail: Readonly<Record<string, string | number>>) => void;

export interface SideSlotProps {
  /** The slot's width now, from the layout seam; 0 while what it holds is away. */
  width: number;
  /** Which edge of the reader it stands at: what it holds slides out past that edge and back in from it. */
  side: 'left' | 'right';
  /** What it holds (the section list, a panel). Null with a width of 0; while it slides away the slot keeps the last one. */
  children: ReactNode;
  /** The held view's own style (its line against the note). */
  style?: StyleProp<ViewStyle>;
  /** The apps: once each settle, the slot's measured width against what it was given (`READER_SLOT_WIDTH`, R1-176 review M2). */
  log?: ReaderLog;
}

const WEB = Platform.OS === 'web' && typeof document !== 'undefined';

/**
 * A place beside the note for the section list or a panel (`ReaderScreen`). It opens and closes with the reader's one
 * movement: the slot's width moves, and what it holds keeps its full width and slides with the slot's inner edge, so
 * nothing in it is laid out again on the way. While it slides away it takes no touch and no key, and a screen reader
 * skips it; the keyboard goes back to what opened it. Where the frame cuts (`useReaderCut`) it is gone at once.
 */
export function SideSlot({ width, side, children, style, log }: SideSlotProps) {
  const cut = useReaderCut();
  const moved = useReaderMoved(width);
  const held = useRef<{ node: ReactNode; width: number } | null>(null);
  if (width > 0 && children) held.current = { node: children, width };
  // The slot's last two widths: a move between two open widths (one panel taking another's place) fills the wider.
  const span = useRef({ from: width, to: width });
  if (span.current.to !== width) span.current = { from: span.current.to, to: width };
  const open = width > 0 && !!children;
  // Away, but still sliding: kept for the length of the movement, then let go.
  const [leaving, setLeaving] = useState(false);
  const was = useRef(open);
  useEffect(() => {
    const before = was.current;
    was.current = open;
    if (open || !before || cut) return void setLeaving(false);
    setLeaving(true);
    const done = setTimeout(() => setLeaving(false), READER_MOVE);
    return () => clearTimeout(done);
  }, [open, cut]);
  const slot = useRef<ComponentRef<typeof View>>(null);
  useLeavingKeyboard(slot, open);
  const resting = typeof moved === 'number';
  const measured = useSettledWidth(log, side, width, held.current?.width ?? 0, resting);
  // The render in which it closes comes before that effect: it is leaving from then on, or it would blink out.
  const shown = open || (!cut && (leaving || was.current));
  if (!shown || !held.current) {
    if (!open) held.current = null;
    return null;
  }
  return (
    <Animated.View ref={slot} onLayout={measured.slot} style={[styles.slot, side === 'left' ? styles.left : null, { width: moved }]} pointerEvents={open ? 'auto' : 'none'} importantForAccessibility={open ? 'auto' : 'no-hide-descendants'} aria-hidden={open ? undefined : true}>
      <View onLayout={measured.held} style={[styles.held, style, { width: sideHeldWidth(held.current.width, span.current, !resting) }]}>{held.current.node}</View>
    </Animated.View>
  );
}

/** How long after a slot comes to rest its widths are logged: the last layout of the movement or the cut is in by then. */
const SETTLE_LOG_MS = READER_MOVE * 2;
const NATIVE = Platform.OS !== 'web';

/**
 * R1-176 review M2: on the apps, once each time a slot comes to rest open (after it opens, closes, the window turns or
 * Contents changes), logs `READER_SLOT_WIDTH` with the width the seam gave the slot, the slot's and the held view's
 * widths as laid out, and the window, so one tablet build proves or disproves a slot left at an older width.
 */
function useSettledWidth(log: ReaderLog | undefined, side: string, width: number, heldWidth: number, resting: boolean) {
  const shape = useWindowShape();
  const seen = useRef<{ slot: number | null; held: number | null }>({ slot: null, held: null });
  useEffect(() => {
    if (!log || !NATIVE || !resting || width <= 0) return;
    const t = setTimeout(() => {
      const { slot, held } = seen.current;
      log('READER_SLOT_WIDTH', { side, expected: width, slot: slot === null ? 'none' : Math.round(slot), held: held === null ? 'none' : Math.round(held), heldExpected: heldWidth, window: shape });
    }, SETTLE_LOG_MS);
    return () => clearTimeout(t);
  }, [log, side, width, heldWidth, resting, shape]);
  // The same two functions every render: a new `onLayout` on the moving slot would re-attach its animated props each frame.
  const on = !!log && NATIVE;
  return useMemo(
    () => ({
      slot: on ? (e: LayoutChangeEvent) => void (seen.current.slot = e.nativeEvent.layout.width) : undefined,
      held: on ? (e: LayoutChangeEvent) => void (seen.current.held = e.nativeEvent.layout.width) : undefined,
    }),
    [on],
  );
}

/**
 * The web's keyboard while a slot slides away: nothing in it can be reached or pressed (`inert`), and if the keyboard
 * was in it, it goes back to what had it when the slot opened, where that is still on the page (also when the slot is
 * gone at once and took the keyboard with it). Otherwise the keyboard is nowhere: whoever opened the slot gives it a place.
 */
function useLeavingKeyboard(slot: { current: unknown }, open: boolean): void {
  const opener = useRef<Element | null>(null);
  // Whether the keyboard was last in the slot: still known once the slot has left the page and taken it along (a
  // browser may say the keyboard left just before, with nowhere it went to; only a move to another place counts).
  const within = useRef(false);
  useLayoutEffect(() => {
    const el = WEB && open ? (slot.current as HTMLElement | null) : null;
    if (!el) return;
    const into = (): void => void (within.current = true);
    const out = (e: FocusEvent): void => {
      if (e.relatedTarget && !el.contains(e.relatedTarget as Node)) within.current = false;
    };
    within.current = el.contains(document.activeElement);
    el.addEventListener('focusin', into);
    el.addEventListener('focusout', out);
    return () => {
      el.removeEventListener('focusin', into);
      el.removeEventListener('focusout', out);
    };
  }, [slot, open]);
  useLayoutEffect(() => {
    if (!WEB) return;
    const el = slot.current as HTMLElement | null;
    const at = document.activeElement;
    if (open) {
      if (el) el.inert = false;
      if (!el?.contains(at)) opener.current = at;
      return;
    }
    if (el) el.inert = true;
    const had = within.current;
    within.current = false;
    // Sliding away with the keyboard in it, or gone at once (a cut) and the keyboard with it.
    if (!had || !(el ? el.contains(at) : !at || at === document.body)) return;
    if (el && at instanceof HTMLElement) at.blur();
    const from = opener.current;
    if (from instanceof HTMLElement && from.isConnected) from.focus({ preventScroll: true });
  }, [slot, open]);
}

const styles = StyleSheet.create({
  // The held view is as wide as the open slot: it stays against the slot's inner edge and is cut at the outer one.
  slot: { overflow: 'hidden', flexDirection: 'row' },
  left: { justifyContent: 'flex-end' },
  // Its width is a number (`sideHeldWidth`), never a share of the slot: Android resolved `minWidth: '100%'` against the
  // window (Tab S9, `READER_SLOT_WIDTH` held 1691 in a 280 slot). It keeps that width as the slot narrows round it.
  held: { flexShrink: 0 },
});
