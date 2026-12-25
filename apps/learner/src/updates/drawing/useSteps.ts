import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';

/** How long the step on the page waits once Play is pressed: it was already read, so the picture moves almost at once. */
const START_MS = 350;

/**
 * Steps that play by themselves, one every `every` ms, and stop at the last. Choosing a step stops the playing; the
 * page going away stops it too.
 */
export function useSteps(count: number, every: number, quickStart = false) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = step >= count - 1;
  // Set by Play, for its first step only; from the start again, the first step is given its time.
  const quick = useRef(false);
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => (last ? setPlaying(false) : setStep((s) => s + 1)), quick.current ? START_MS : every);
    quick.current = false;
    return () => clearTimeout(t);
  }, [playing, step, last, every]);
  useFocusEffect(useCallback(() => () => setPlaying(false), []));
  const go = useCallback((n: number) => {
    setPlaying(false);
    setStep(n);
  }, []);
  const toggle = useCallback(() => {
    if (playing) return setPlaying(false);
    quick.current = quickStart && !last;
    if (last) setStep(0);
    setPlaying(true);
  }, [playing, last, quickStart]);
  return { step, playing, last, go, toggle };
}
