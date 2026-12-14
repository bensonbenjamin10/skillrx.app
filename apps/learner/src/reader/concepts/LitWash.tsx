import { readerTheme } from '@skillrx/tokens';
import { useReducedMotion } from '@skillrx/ui';
import { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
import { useReaderTheme } from '../theme';
import { useConceptLinks } from './ConceptLinks';

/** How long the place a link opened stays tinted before it fades (board LinkOpenedPhone: "tinted for a moment"). */
const HOLD_MS = 1200;
const FADE_MS = 600;
/** Blended at full strength the tint muddies a box's own ground. */
const PEAK = 0.75;

/**
 * The block a link opened the note at, tinted for a moment so her eye lands on it, then faded. Laid over the block and
 * blended with it (multiplied on a light page, screened on night), so a box's own ground is tinted too and the words
 * keep their ink. With reduced motion it does not fade: it goes at once when its time is up.
 */
export function LitWash({ id }: { id: string }) {
  const t = useReaderTheme();
  const lit = useConceptLinks()?.lit === id;
  const still = useReducedMotion();
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!lit) return;
    fade.setValue(PEAK);
    const run = still ? null : Animated.sequence([Animated.delay(HOLD_MS), Animated.timing(fade, { toValue: 0, duration: FADE_MS, useNativeDriver: false })]);
    if (run) run.start();
    const off = still ? setTimeout(() => fade.setValue(0), HOLD_MS + FADE_MS) : null;
    return () => {
      run?.stop();
      if (off) clearTimeout(off);
    };
  }, [lit, still, fade]);
  if (!lit) return null;
  const blend = t === readerTheme.night ? 'screen' : 'multiply';
  return <Animated.View pointerEvents="none" style={[styles.wash, { backgroundColor: t.track, opacity: fade, mixBlendMode: blend }]} />;
}

const styles = StyleSheet.create({
  wash: { position: 'absolute', top: -6, bottom: -6, left: -10, right: -10, borderRadius: 10 },
});
