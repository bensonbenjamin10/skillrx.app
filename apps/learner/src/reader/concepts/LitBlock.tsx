import { useReducedMotion } from '@skillrx/ui';
import { useEffect, useMemo, useRef, type ReactNode } from 'react';
import { Animated } from 'react-native';
import { useReaderTheme } from '../theme';
import { TermBlockContext, useConceptLinks } from './ConceptLinks';
import { LitTextContext, withAlpha } from './litText';

/** How long the words a link opened stay tinted before they fade (board LinkOpenedPhone: "tinted for a moment"). */
const HOLD_MS = 1200;
const FADE_MS = 600;

/**
 * The block a link opened the note at: its words are tinted for a moment, as a highlight, so her eye lands on them,
 * then the tint fades (design pass on PR 162, F1: never the block's own fill or edge). With reduced motion it does not
 * fade: it goes at once when its time is up. It also names the block to the links in it (`TermBlockContext`).
 */
export function LitBlock({ id, children }: { id: string; children: ReactNode }) {
  const t = useReaderTheme();
  const lit = useConceptLinks()?.lit === id;
  const still = useReducedMotion();
  const fade = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!lit) return;
    fade.setValue(1);
    const run = still ? null : Animated.sequence([Animated.delay(HOLD_MS), Animated.timing(fade, { toValue: 0, duration: FADE_MS, useNativeDriver: false })]);
    if (run) run.start();
    const off = still ? setTimeout(() => fade.setValue(0), HOLD_MS + FADE_MS) : null;
    return () => {
      run?.stop();
      if (off) clearTimeout(off);
    };
  }, [lit, still, fade]);
  const tint = useMemo(() => fade.interpolate({ inputRange: [0, 1], outputRange: [withAlpha(t.linkLit, 0), withAlpha(t.linkLit, 1)] }), [fade, t.linkLit]);
  return (
    <TermBlockContext.Provider value={id}>
      <LitTextContext.Provider value={lit ? tint : null}>{children}</LitTextContext.Provider>
    </TermBlockContext.Provider>
  );
}
