import { color, space } from '@skillrx/tokens';
import { useKeyboardUp, useOpenLayout, useReducedMotion } from '@skillrx/ui';
import { useEffect, useRef, useState, type ComponentRef, type ReactNode } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';
import { OpenFlag, type Flag } from './OpenFlag';
import { useMood } from './scene/moods';

const WEB = Platform.OS === 'web';
/** A step's panel settles from this far; the first one rises from below the window. */
const SETTLE = 44;
/** This near its end counts as at it. */
const END = 24;

interface Props {
  head: ReactNode;
  footer?: ReactNode;
  /** Pinned to the panel's top right (a sheet or a card). */
  flag?: Flag | null;
  /** This step is in front: it settles into place each time it comes back. */
  front: boolean;
  /** A choice's full list, in place of the step, which waits under it as she left it. */
  over?: ReactNode;
  /** Its height never changes with what it holds, and what it holds starts at its top (a screen of its own, over a page). */
  held?: boolean;
  children: ReactNode;
}

/**
 * The white panel the questions sit on (ADR-0042): a sheet from a phone's foot, a card low on a tablet, the right side
 * on the web. As tall as what it holds up to its limit, then the middle scrolls between the top row and the actions.
 */
export function OpenPanel({ head, footer, flag, front, over, held, children }: Props) {
  const { mode, panel, height, short } = useOpenLayout();
  const insets = useSafeAreaInsets();
  const { arrived } = useMood();
  const still = useReducedMotion();
  const keyboard = useKeyboardUp();
  const side = mode === 'side';
  const place = useRef(new Animated.Value(1)).current;
  const first = useRef(!arrived);
  useEffect(() => {
    if (!arrived || !front) return;
    place.setValue(1);
    const run = Animated.timing(place, { toValue: 0, duration: still ? 0 : first.current ? 560 : 340, easing: Easing.bezier(0.2, 0.9, 0.3, 1), useNativeDriver: !WEB });
    run.start(({ finished }) => {
      if (finished) first.current = false;
    });
    return () => run.stop();
  }, [arrived, front, still, place]);
  // What stands under the scrolling part can grow as she answers (Change my goal's summary): when she tapped low on the
  // screen with the end in view, the end stays in view, so her answer is not left under it.
  const middle = useRef<ComponentRef<typeof ScrollView>>(null);
  const seen = useRef({ y: 0, view: 0, content: 0, tap: 0 }).current;
  // More of it under the edge: the edge says so, or a year she never saw would be kept for her.
  const [more, setMore] = useState(false);
  const look = () => setMore(seen.content - seen.y - seen.view > END);
  const onView = (view: number) => {
    const atEnd = seen.tap > height * 0.6 && seen.view > 0 && seen.y + seen.view >= seen.content - END;
    if (view < seen.view && atEnd) middle.current?.scrollToEnd({ animated: false });
    seen.view = view;
    look();
  };
  const far = first.current && !side ? height * 0.7 : SETTLE;
  const shift = place.interpolate({ inputRange: [0, 1], outputRange: [0, far] });
  const shown = arrived ? (side ? place.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) : 1) : 0;
  const foot = mode === 'sheet' && !keyboard ? Math.max(panel.padBottom, insets.bottom + space.sm) : panel.padBottom;
  // On the panel, not on what lifts it for the keyboard: that one sets its own padding.
  const bottom = mode === 'sheet' || (keyboard && !side) ? 0 : panel.bottom + insets.bottom;
  return (
    <KeyboardAvoidingView
      behavior={WEB ? undefined : 'padding'}
      enabled={!WEB}
      pointerEvents="box-none"
      style={[styles.fill, side ? styles.side : styles.low, { paddingTop: side ? panel.inset + insets.top : insets.top + (over ? panel.overTop : space.sm), paddingRight: side ? panel.inset + insets.right : 0 }]}
    >
      <Animated.View
        role={held ? undefined : 'main'}
        style={[
          styles.panel, side ? styles.tall : over ? styles.whole : held ? { height: panel.maxHeight } : { maxHeight: panel.maxHeight }, held && styles.top, mode === 'sheet' && styles.sheet,
          { width: panel.width, marginBottom: bottom, paddingHorizontal: panel.padX, paddingTop: panel.padTop, paddingBottom: foot, borderTopLeftRadius: panel.radius, borderTopRightRadius: panel.radius, borderBottomLeftRadius: mode === 'sheet' ? 0 : panel.radius, borderBottomRightRadius: mode === 'sheet' ? 0 : panel.radius, opacity: shown, transform: [side ? { translateX: shift } : { translateY: shift }] },
        ]}
      >
        {flag && !over ? <OpenFlag {...flag} style={styles.flag} /> : null}
        {/* The sheet settles up from under the window's edge: white under it, never the sky. */}
        {mode === 'sheet' ? <View style={styles.under} /> : null}
        {over}
        {over ? null : head}
        <ScrollView
          ref={middle}
          scrollEventThrottle={32}
          onScroll={(e) => { seen.y = e.nativeEvent.contentOffset.y; look(); }}
          onContentSizeChange={(_, h) => { seen.content = h; look(); }}
          onLayout={(e) => onView(e.nativeEvent.layout.height)}
          keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={[styles.scroll, held && styles.fills, !!over && styles.hidden, { marginHorizontal: -panel.padX }]} contentContainerStyle={{ paddingHorizontal: panel.padX, paddingVertical: 2 }}>
          <View onStartShouldSetResponderCapture={(e) => { seen.tap = e.nativeEvent.pageY; return false; }}>{children}</View>
        </ScrollView>
        {footer && !over ? (
          <View style={[styles.footer, { marginHorizontal: -panel.padX, paddingHorizontal: panel.padX }, more && styles.edge]}>
            {more && short ? <View style={styles.more} aria-hidden><Svg width={16} height={16} viewBox="0 0 24 24" fill="none"><Path d="M6 9l6 6 6-6" stroke={color.tealText} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" /></Svg></View> : null}
            {footer}
          </View>
        ) : null}
      </Animated.View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  low: { justifyContent: 'flex-end', alignItems: 'center' },
  side: { alignItems: 'flex-end' },
  panel: { flexShrink: 1, backgroundColor: color.surface },
  tall: { flex: 1, justifyContent: 'center' },
  whole: { flex: 1 },
  sheet: { maxWidth: '100%' },
  top: { justifyContent: 'flex-start' },
  fills: { flexGrow: 1 },
  flag: { position: 'absolute', right: space.md, bottom: '100%', marginBottom: space.md },
  under: { position: 'absolute', top: '100%', left: 0, right: 0, height: SETTLE * 2, marginTop: -1, backgroundColor: color.surface },
  // It runs to the panel's edges, so a focus ring or a rail is never cut at the padding.
  scroll: { flexGrow: 0, flexShrink: 1 },
  hidden: { display: 'none' },
  footer: { paddingTop: 14, gap: space.xs },
  edge: { boxShadow: `0px -1px 0px ${color.line}, 0px -12px 14px -4px ${color.surface}` },
  more: { position: 'absolute', top: -14, alignSelf: 'center', width: 28, height: 28, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: color.surface, borderWidth: 1, borderColor: color.line },
});
