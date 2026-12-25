import { useFocusEffect } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';

/**
 * Steps that play by themselves, one every `every` ms, and stop at the last. Choosing a step stops the playing; the
 * page going away stops it too.
 */
export function useSteps(count: number, every: number) {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = step >= count - 1;
  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => (last ? setPlaying(false) : setStep((s) => s + 1)), every);
    return () => clearTimeout(t);
  }, [playing, step, last, every]);
  useFocusEffect(useCallback(() => () => setPlaying(false), []));
  const go = useCallback((n: number) => {
    setPlaying(false);
    setStep(n);
  }, []);
  const toggle = useCallback(() => {
    if (playing) return setPlaying(false);
    if (last) setStep(0);
    setPlaying(true);
  }, [playing, last]);
  return { step, playing, last, go, toggle };
}
