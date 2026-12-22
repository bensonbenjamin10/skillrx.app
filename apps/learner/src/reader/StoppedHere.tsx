import { font, type } from '@skillrx/tokens';
import { useReaderLayout, useReducedMotion } from '@skillrx/ui';
import { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, Text } from 'react-native';
import { READ_LINE } from './position';
import { useReaderTheme } from './theme';

const FADE_MS = 200;

/**
 * "You stopped here" (board ReaderPhoneBar): one teal line over the block the note opened at, on a clean start, the end
 * of what comes before it covered. It goes as soon as she scrolls. It lies over the note and takes no room in it, so
 * nothing moves as it goes. `at`: the offset the note was put at (null: it never was, or she has moved). `heading`: the
 * block under it is a heading, which brings space of its own.
 */
export function StoppedHere({ at, heading }: { at: number | null; heading: boolean }) {
  const t = useReaderTheme();
  const { gutter, markLane, contentWidth, wideWidth } = useReaderLayout();
  // Past the column as far as the widest thing in it (a table), so nothing of what came before shows beside the words.
  const past = Math.max(gutter, Math.ceil((wideWidth - contentWidth) / 2));
  const still = useReducedMotion();
  const last = useRef(at);
  if (at !== null) last.current = at;
  const fade = useRef(new Animated.Value(1)).current;
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (at !== null) {
      fade.setValue(1);
      return setGone(false);
    }
    if (last.current === null) return;
    if (still) return setGone(true);
    const out = Animated.timing(fade, { toValue: 0, duration: FADE_MS, useNativeDriver: false });
    out.start(({ finished }) => finished && setGone(true));
    return () => out.stop();
  }, [at, still, fade]);
  if (last.current === null || gone) return null;
  return (
    <Animated.View pointerEvents="none" style={[styles.box, { top: last.current, left: -past - markLane, right: -past, paddingLeft: past + markLane, paddingBottom: heading ? 0 : 5, backgroundColor: t.page, opacity: fade }]}>
      <Text style={[styles.text, { color: t.tealText }]}>You stopped here</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  box: { position: 'absolute', height: READ_LINE - 1, justifyContent: 'flex-end' },
  text: { fontFamily: font.uiSemibold, fontSize: type.label.size, lineHeight: type.label.line },
});
