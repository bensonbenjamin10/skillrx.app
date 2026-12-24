import { useCallback, useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing, Platform, type GestureResponderEvent } from 'react-native';
import { barAfter, BAR_SHOWN } from './readerBar';
import { useReducedMotion } from './useReducedMotion';

/** The bar's own movement: quick, so it is out of the way before the eye follows it. */
const BAR_MOVE = 180;
/** A tap: as long and as far as a finger may stay and stray. Longer is a press on the words, further a scroll. */
const TAP = { ms: 350, px: 10 } as const;

/** Whether TalkBack or VoiceOver is on. The web cannot tell: there a hidden bar stays in the tab order and shows on focus. */
function useScreenReader(): boolean {
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let live = true;
    void AccessibilityInfo.isScreenReaderEnabled().then((v) => live && setOn(v));
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', setOn);
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  return on;
}

/** Whether the keyboard put the focus there: a mouse press leaves it on a button too, and must not hold the bar. */
const byKeyboard = (target: unknown): boolean => Platform.OS !== 'web' || !!(target as { matches?: (s: string) => boolean }).matches?.(':focus-visible');

/**
 * The reader's bar as she reads (ADR-0035 §4): away on a scroll down, back on a 12-point scroll up or a tap on the page.
 * `keep`: it does not go at all (the daily limit, a list or panel beside the note whose buttons it holds). Nor does it
 * go for a screen reader, or while the keyboard is in it. `slide`: how far up it stands, 0 to -`height`.
 */
export function useReaderBar(height: number, keep: boolean) {
  const state = useRef(BAR_SHOWN);
  const [away, setAway] = useState(false);
  const [focused, setFocused] = useState(false);
  const reader = useScreenReader();
  const stays = keep || focused || reader;
  const hidden = away && !stays;
  const show = useCallback(() => {
    state.current = { ...state.current, hidden: false };
    setAway(false);
  }, []);
  // Once kept, it starts again from here: it does not vanish by itself when the reason to keep it has gone.
  useEffect(() => {
    if (stays) show();
  }, [stays, show]);
  const scrolled = useCallback(
    (at: { y: number; max: number; own: boolean }) => {
      state.current = barAfter(state.current, { ...at, height });
      if (stays) state.current = { hidden: false, turn: state.current.turn };
      setAway(state.current.hidden);
    },
    [height, stays],
  );
  const still = useReducedMotion();
  const slide = useRef(new Animated.Value(0)).current;
  const to = hidden ? -height : 0;
  useEffect(() => {
    if (still) return slide.setValue(to);
    const move = Animated.timing(slide, { toValue: to, duration: BAR_MOVE, easing: Easing.out(Easing.quad), useNativeDriver: Platform.OS !== 'web' });
    move.start();
    return () => move.stop();
  }, [to, still, slide]);
  // A tap nothing else on the page took (a link, an option and the player's buttons keep theirs) brings it back.
  const down = useRef({ x: 0, y: 0, at: 0 });
  const tap = {
    onStartShouldSetResponder: () => hidden,
    onResponderGrant: (e: GestureResponderEvent) => void (down.current = { x: e.nativeEvent.pageX, y: e.nativeEvent.pageY, at: Date.now() }),
    onResponderRelease: (e: GestureResponderEvent) => {
      const d = down.current;
      const near = Math.hypot(e.nativeEvent.pageX - d.x, e.nativeEvent.pageY - d.y) <= TAP.px;
      if (near && Date.now() - d.at <= TAP.ms) show();
    },
  };
  return { hidden, slide, scrolled, show, tap, focus: { onFocus: (e: { target: unknown }) => setFocused(byKeyboard(e.target)), onBlur: () => setFocused(false) } };
}
