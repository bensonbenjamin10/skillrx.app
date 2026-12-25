import { color, space } from '@skillrx/tokens';
import { useKeyboardUp, useOpenLayout, useReducedMotion } from '@skillrx/ui';
import { useEffect, useRef, type ComponentRef, type ReactNode } from 'react';
import { Animated, Easing, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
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
  children: ReactNode;
}

/**
 * The white panel the questions sit on (ADR-0042): a sheet from a phone's foot, a card low on a tablet, the right side
 * on the web. As tall as what it holds up to its limit, then the middle scrolls between the top row and the actions.
 */
export function OpenPanel({ head, footer, flag, front, over, children }: Props) {
  const { mode, panel, height } = useOpenLayout();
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
  // What stands under the scrolling part can grow as she answers (Change my goal's summary): at its end, it stays at its
  // end, so the answer just tapped is not left under it.
  const middle = useRef<ComponentRef<typeof ScrollView>>(null);
  const seen = useRef({ y: 0, view: 0, content: 0 }).current;
  const onView = (view: number) => {
    const atEnd = seen.view > 0 && seen.y + seen.view >= seen.content - END;
    if (view < seen.view && atEnd) middle.current?.scrollToEnd({ animated: false });
    seen.view = view;
  };
  const far = first.current && !side ? height * 0.7 : SETTLE;
  const shift = place.interpolate({ inputRange: [0, 1], outputRange: [0, far] });
  const shown = arrived ? (side ? place.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) : 1) : 0;
  const foot = mode === 'sheet' && !keyboard ? Math.max(panel.padBottom, insets.bottom + space.sm) : panel.padBottom;
  return (
    <KeyboardAvoidingView
      behavior={WEB ? undefined : 'padding'}
      enabled={!WEB}
      pointerEvents="box-none"
      style={[styles.fill, side ? styles.side : styles.low, { paddingTop: side ? panel.inset + insets.top : insets.top + (over ? panel.overTop : space.sm), paddingBottom: keyboard && !side ? 0 : panel.bottom, paddingRight: side ? panel.inset + insets.right : 0 }]}
    >
      <Animated.View
        role="main"
        style={[
          styles.panel, side ? styles.tall : over ? styles.whole : { maxHeight: panel.maxHeight }, mode === 'sheet' && styles.sheet,
          { width: panel.width, paddingHorizontal: panel.padX, paddingTop: panel.padTop, paddingBottom: foot, borderTopLeftRadius: panel.radius, borderTopRightRadius: panel.radius, borderBottomLeftRadius: mode === 'sheet' ? 0 : panel.radius, borderBottomRightRadius: mode === 'sheet' ? 0 : panel.radius, opacity: shown, transform: [side ? { translateX: shift } : { translateY: shift }] },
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
          onScroll={(e) => { seen.y = e.nativeEvent.contentOffset.y; }}
          onContentSizeChange={(_, h) => { seen.content = h; }}
          onLayout={(e) => onView(e.nativeEvent.layout.height)}
          keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false} style={[styles.scroll, !!over && styles.hidden, { marginHorizontal: -panel.padX }]} contentContainerStyle={{ paddingHorizontal: panel.padX, paddingVertical: 2 }}>
          {children}
        </ScrollView>
        {footer && !over ? <View style={styles.footer}>{footer}</View> : null}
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
  flag: { right: space.md, bottom: '100%', marginBottom: space.md },
  under: { position: 'absolute', top: '100%', left: 0, right: 0, height: SETTLE * 2, marginTop: -1, backgroundColor: color.surface },
  // It runs to the panel's edges, so a focus ring or a rail is never cut at the padding.
  scroll: { flexGrow: 0, flexShrink: 1 },
  hidden: { display: 'none' },
  footer: { paddingTop: 14, gap: space.xs },
});
